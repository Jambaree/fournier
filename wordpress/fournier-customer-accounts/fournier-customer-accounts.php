<?php
/**
 * Plugin Name: Fournier Customer Accounts
 * Description: Customer registration with administrator approval and private website sessions. No automatic access to existing enquiries or documents.
 * Version: 1.0.0
 * Requires PHP: 8.2
 * Update URI: false
 */
if (!defined('ABSPATH')) exit;
final class Fournier_Customer_Accounts {
    const OPTION='fournier_customer_accounts_enabled';
    const META='fournier_customer_account';
    const STATUS='fournier_customer_status';
    const PENDING='fournier_customer_pending';
    const CUSTOMER='fournier_customer';
    const SITE='https://www.rfautogroup.com';
    static function install(){
        add_role(self::PENDING,'Customer — awaiting approval',[]);
        add_role(self::CUSTOMER,'Approved customer',[]);
        add_option(self::OPTION,false,'',false);
    }
    static function boot(){
        add_action('rest_api_init',function(){
            foreach(['status','register','login','forgot','reset','session','logout'] as $action){
                register_rest_route('gf/v2','/fournier-accounts/'.$action,['methods'=>'POST','permission_callback'=>fn()=>current_user_can('manage_options'),'callback'=>function($r)use($action){return self::dispatch($action,$r);}]);
            }
        });
        add_action('admin_menu',fn()=>add_management_page('Customer accounts','Customer accounts','manage_options','fournier-customer-accounts',[__CLASS__,'page']));
        add_action('admin_post_fournier_customer_account',[__CLASS__,'admin_action']);
        add_action('admin_init',function(){if(self::is_customer(wp_get_current_user())&&!wp_doing_ajax()){wp_redirect(self::SITE.'/customer-login');exit;}});
        add_filter('show_admin_bar',fn($show)=>self::is_customer(wp_get_current_user())?false:$show);
        add_action('wp_set_password',function($password,$id){$u=get_user_by('id',$id);if(self::is_customer($u))WP_Session_Tokens::get_instance($id)->destroy_all();},10,2);
        add_filter('authenticate',function($user){
            if($user instanceof WP_User&&self::is_customer($user)&&(!get_option(self::OPTION)||get_user_meta($user->ID,self::STATUS,true)!=='approved'))return new WP_Error('invalid_credentials','Unable to sign in. Contact Fournier if you need help.');
            return $user;
        },100,1);
    }
    static function is_customer($u){return $u instanceof WP_User&&(bool)get_user_meta($u->ID,self::META,true);}
    static function approved($u){return self::is_customer($u)&&get_user_meta($u->ID,self::STATUS,true)==='approved'&&in_array(self::CUSTOMER,$u->roles,true)&&!user_can($u,'manage_options');}
    static function response($data,$status=200){return new WP_REST_Response($data,$status,['Cache-Control'=>'private, no-store, max-age=0','X-Content-Type-Options'=>'nosniff']);}
    static function denied(){return new WP_Error('account_access','Unable to sign in. Check your details, or contact Fournier about account approval.',['status'=>401]);}
    static function limit($key,$max,$seconds){
        global $wpdb;$key='fournier_account_limit_'.hash('sha256',$key.':'.floor(time()/$seconds));
        // Atomic increments avoid read/modify/write races on concurrent requests.
        add_option($key,'0','',false);
        $count=$wpdb->query($wpdb->prepare("UPDATE {$wpdb->options} SET option_value=CAST(option_value AS UNSIGNED)+1 WHERE option_name=%s AND CAST(option_value AS UNSIGNED)<%d",$key,$max));
        wp_cache_delete($key,'options');
        if(!wp_next_scheduled('fournier_account_cleanup',[$key]))wp_schedule_single_event(time()+$seconds*2,'fournier_account_cleanup',[$key]);
        return $count===1;
    }
    static function dispatch($action,$r){
        if($action==='status')return self::response(['enabled'=>(bool)get_option(self::OPTION)]);
        if(!get_option(self::OPTION))return new WP_Error('unavailable','Customer accounts are not available yet.',['status'=>503]);
        if(!in_array($action,['session','logout'],true)){
            $email=$action==='reset'?'reset:'.(string)$r->get_param('login'):strtolower(trim((string)$r->get_param('email')));$client=(string)$r->get_param('client');
            if(!preg_match('/^[a-f0-9]{64}$/D',$client)||!self::limit('ip:'.$action.':'.$client,$action==='login'?30:8,900)||!self::limit('email:'.$action.':'.$email,$action==='login'?10:3,900))return new WP_Error('rate_limit','Please wait a little before trying again.',['status'=>429]);
        }
        return self::$action($r);
    }
    static function register($r){
        $email=strtolower(trim((string)$r->get_param('email')));$name=sanitize_text_field((string)$r->get_param('name'));
        if(!is_email($email)||strlen($email)>254||strlen($name)<2||strlen($name)>120)return new WP_Error('invalid','Enter your name and a valid email address.',['status'=>400]);
        $message='If this email can be used, your account request has been received. Fournier must approve access before you can sign in. Check your email for the next step.';
        if(email_exists($email))return self::response(['message'=>$message]);
        $id=wp_insert_user(['user_login'=>'customer_'.bin2hex(random_bytes(12)),'user_email'=>$email,'display_name'=>$name,'user_pass'=>wp_generate_password(64,true,true),'role'=>self::PENDING]);
        if(is_wp_error($id))return self::response(['message'=>$message]);
        update_user_meta($id,self::META,1);update_user_meta($id,self::STATUS,'pending');
        wp_mail($email,'Your Fournier customer account request',"We received your customer account request. Rob must approve access before you can sign in. If approved, you will receive an email to set your password.\n\nAn account request does not book or pay for appraisal work.\n\nIf you did not request an account, no action is needed. Contact info@rfautogroup.com if you need help.");
        wp_mail('info@rfautogroup.com','Customer account approval requested',"A customer account request is awaiting review.\n\nReview it in WordPress: ".admin_url('tools.php?page=fournier-customer-accounts')."\n\nApproving an account does not grant access to any existing enquiry or document.");
        return self::response(['message'=>$message]);
    }
    static function login($r){
        $u=wp_authenticate((string)$r->get_param('email'),(string)$r->get_param('password'));
        if(is_wp_error($u)||!self::approved($u)||!get_user_meta($u->ID,'fournier_customer_verified',true))return self::denied();
        $expires=time()+12*HOUR_IN_SECONDS;$token=WP_Session_Tokens::get_instance($u->ID)->create($expires);
        return self::response(['session'=>$u->ID.':'.$token,'expires'=>$expires]);
    }
    static function setup_mail($u){
        $key=get_password_reset_key($u);if(is_wp_error($key))return false;
        $url=self::SITE.'/customer-login#'.http_build_query(['login'=>$u->user_login,'key'=>$key],'','&',PHP_QUERY_RFC3986);
        return wp_mail($u->user_email,'Set your Fournier customer password',"Your account is approved. Use this private link to set or reset your password:\n\n".$url."\n\nThis link expires in 24 hours. If you did not request it, ignore this email. Do not forward the link.\n\nAccount access does not book or pay for appraisal work. Contact info@rfautogroup.com if you need help.");
    }
    static function forgot($r){
        $u=get_user_by('email',(string)$r->get_param('email'));
        if($u&&self::approved($u))self::setup_mail($u);
        return self::response(['message'=>'If an approved account matches that email, a password setup link has been sent. If approval is still pending, please wait for the approval email.']);
    }
    static function reset($r){
        $password=(string)$r->get_param('password');if(strlen($password)<12||strlen($password)>128)return new WP_Error('password','Use a password between 12 and 128 characters.',['status'=>400]);
        $u=check_password_reset_key((string)$r->get_param('key'),(string)$r->get_param('login'));
        if(is_wp_error($u)||!self::approved($u))return new WP_Error('reset','This password link is invalid or expired. Request another link.',['status'=>400]);
        reset_password($u,$password);WP_Session_Tokens::get_instance($u->ID)->destroy_all();update_user_meta($u->ID,'fournier_customer_verified',time());
        return self::response(['message'=>'Your password is saved. You can now sign in with your email address.']);
    }
    static function user_for_session($r){
        $session=(string)$r->get_param('session');if(!preg_match('/^([1-9][0-9]{0,11}):([a-zA-Z0-9]{43})$/D',$session,$m))return false;
        $u=get_user_by('id',(int)$m[1]);return $u&&self::approved($u)&&WP_Session_Tokens::get_instance($u->ID)->verify($m[2])?$u:false;
    }
    static function session($r){
        $u=self::user_for_session($r);if(!$u)return self::denied();
        // Account approval never exposes Gravity Forms entries, uploads or other users.
        return self::response(['customer'=>['name'=>$u->display_name,'email'=>$u->user_email],'approved'=>true]);
    }
    static function logout($r){
        $u=self::user_for_session($r);if($u){[, $token]=explode(':',(string)$r->get_param('session'),2);WP_Session_Tokens::get_instance($u->ID)->destroy($token);}
        return self::response(['message'=>'You are signed out.']);
    }
    static function page(){
        if(!current_user_can('manage_options'))return;
        echo '<div class="wrap"><h1>Customer accounts</h1><p>Anyone may request an account. You must approve access. Approval sends a private password-setup email; the customer must use it to verify their email before signing in. Accounts do not automatically gain access to any enquiry or document.</p><p>Customer accounts: <strong>'.(get_option(self::OPTION)?'Enabled':'Disabled').'</strong></p>';
        echo '<form method="post" action="'.esc_url(admin_url('admin-post.php')).'">';wp_nonce_field('fournier_customer_account');echo '<input type="hidden" name="action" value="fournier_customer_account"><button class="button" name="operation" value="enable">Enable verified customer accounts</button> <button class="button" name="operation" value="disable">Disable customer accounts</button></form><table class="widefat"><thead><tr><th>Customer</th><th>Email</th><th>Status</th><th>Actions</th></tr></thead><tbody>';
        foreach(get_users(['meta_key'=>self::META,'meta_value'=>'1','number'=>100,'orderby'=>'registered','order'=>'DESC']) as $u){
            echo '<tr><td>'.esc_html($u->display_name).'</td><td>'.esc_html($u->user_email).'</td><td>'.esc_html(get_user_meta($u->ID,self::STATUS,true)).'</td><td><form method="post" action="'.esc_url(admin_url('admin-post.php')).'">';wp_nonce_field('fournier_customer_account');echo '<input type="hidden" name="action" value="fournier_customer_account"><input type="hidden" name="customer" value="'.(int)$u->ID.'"><button class="button" name="operation" value="approve">Approve / resend setup email</button> <button class="button" name="operation" value="suspend">Suspend access</button></form></td></tr>';
        }echo '</tbody></table></div>';
    }
    static function approve($id){
        $u=get_user_by('id',$id);if(!self::is_customer($u)||user_can($u,'manage_options'))return false;
        $u->set_role(self::CUSTOMER);update_user_meta($id,self::STATUS,'approved');return self::setup_mail($u);
    }
    static function admin_action(){
        if($_SERVER['REQUEST_METHOD']!=='POST'||!current_user_can('manage_options'))wp_die('Access denied.','Access denied',['response'=>403]);check_admin_referer('fournier_customer_account');
        $op=sanitize_key($_POST['operation']??'');$id=absint($_POST['customer']??0);
        if(in_array($op,['enable','disable'],true))update_option(self::OPTION,$op==='enable',false);
        elseif($op==='approve'){if(!self::approve($id))wp_die('The setup email could not be sent. Check the customer and retry.');}
        elseif($op==='suspend'){$u=get_user_by('id',$id);if(self::is_customer($u)&&!user_can($u,'manage_options')){$u->set_role(self::PENDING);update_user_meta($id,self::STATUS,'suspended');WP_Session_Tokens::get_instance($id)->destroy_all();}}
        wp_safe_redirect(admin_url('tools.php?page=fournier-customer-accounts'));exit;
    }
}
add_action('fournier_account_cleanup',fn($key)=>str_starts_with((string)$key,'fournier_account_limit_')?delete_option($key):false);
register_activation_hook(__FILE__,['Fournier_Customer_Accounts','install']);Fournier_Customer_Accounts::boot();
