<?php
require '/wordpress/wp-load.php';
require '/plugin/fournier-customer-accounts.php';
Fournier_Customer_Accounts::install();
class_alias('Fournier_Customer_Accounts','A');
$results=[];$mail=[];add_filter('pre_wp_mail',function($result,$args)use(&$mail){$mail[]=$args;return true;},10,2);
function check($value,$message='Assertion failed'){if(!$value)throw new Exception($message);}
function test($name,$fn){global $results;$fn();$results[]=['name'=>$name,'pass'=>true];}
function request($data=[]){$r=new WP_REST_Request('POST','/gf/v2/fournier-accounts/register');$r->set_body_params($data);return $r;}
function failed($r,$status){check(is_wp_error($r)&&$r->get_error_data()['status']===$status);}
$client=hash('sha256','synthetic-client');
test('Accounts disabled on install',function()use($client){check(!get_option(A::OPTION));failed(A::dispatch('register',request(['client'=>$client])),503);});
$admin=get_user_by('login','admin');wp_set_current_user($admin->ID);do_action('rest_api_init');
test('Bridge denies signed-out requests',function(){wp_set_current_user(0);$r=rest_do_request(new WP_REST_Request('POST','/gf/v2/fournier-accounts/status'));check(in_array($r->get_status(),[401,403],true));});
wp_set_current_user($admin->ID);update_option(A::OPTION,true,false);
test('Public request creates pending account without password access',function()use($client){$r=A::dispatch('register',request(['client'=>$client,'name'=>'Synthetic Customer A','email'=>'customer-a@example.invalid']));check(!is_wp_error($r));$u=get_user_by('email','customer-a@example.invalid');check($u&&in_array(A::PENDING,$u->roles,true));check(!user_can($u,'read')&&!user_can($u,'manage_options'));check(!A::approved($u));});
$u=get_user_by('email','customer-a@example.invalid');
test('Existing account registration uses identical response and creates no extra account',function()use($client){$r=A::dispatch('register',request(['client'=>$client,'name'=>'Another name','email'=>'customer-a@example.invalid']));check(!is_wp_error($r));check(count(get_users(['meta_key'=>A::META]))===1);check(get_user_by('email','customer-a@example.invalid')->display_name==='Synthetic Customer A');});
test('Signup sends one owner approval alert and no customer acknowledgement',function()use(&$mail){$owner=array_filter($mail,fn($m)=>$m['to']==='info@rfautogroup.com'&&$m['subject']==='Customer account approval requested');$customer=array_filter($mail,fn($m)=>$m['to']==='customer-a@example.invalid');check(count($owner)===1);check(count($customer)===0);});
test('Using the approval inbox as the customer produces only one setup email after approval',function()use(&$mail){$before=count($mail);check(!is_wp_error(A::register(request(['name'=>'Synthetic Self Test','email'=>'info@rfautogroup.com']))));check(count($mail)===$before);$self=get_user_by('email','info@rfautogroup.com');check(A::approve($self->ID));check(count($mail)===$before+1);$last=end($mail);check($last['to']==='info@rfautogroup.com');check($last['subject']==='Set your Fournier customer password');});
test('Pending customer cannot log in even with a known valid password',function()use($u){wp_set_password('synthetic-password-123',$u->ID);failed(A::login(request(['email'=>$u->user_email,'password'=>'synthetic-password-123'])),401);});
test('Approval sends private password link and grants no staff capability',function()use($u,&$mail){check(A::approve($u->ID));$user=get_user_by('id',$u->ID);check(A::approved($user));check(!user_can($user,'read')&&!user_can($user,'manage_options')&&!user_can($user,'gravityforms_view_entries'));$last=end($mail);check(str_contains($last['message'],'https://www.rfautogroup.com/customer-login#'));check(!str_contains($last['message'],'wp-admin'));});
test('Approved but unverified email cannot start a session',function()use($u){failed(A::login(request(['email'=>$u->user_email,'password'=>'synthetic-password-123'])),401);});
test('Invalid reset key cannot change password',function()use($u){failed(A::reset(request(['login'=>$u->user_login,'key'=>'forged','password'=>'new-synthetic-password-123'])),400);});
$key=get_password_reset_key(get_user_by('id',$u->ID));
test('Short password rejected even with correct reset key',function()use($u,$key){failed(A::reset(request(['login'=>$u->user_login,'key'=>$key,'password'=>'short'])),400);});
test('Valid emailed reset key verifies email and is single-use',function()use($u,$key){check(!is_wp_error(A::reset(request(['login'=>$u->user_login,'key'=>$key,'password'=>'new-synthetic-password-123']))));check(get_user_meta($u->ID,'fournier_customer_verified',true));failed(A::reset(request(['login'=>$u->user_login,'key'=>$key,'password'=>'new-synthetic-password-456'])),400);});
$session='';
test('Approved verified customer signs in with opaque server session',function()use($u,&$session){$r=A::login(request(['email'=>$u->user_email,'password'=>'new-synthetic-password-123']));check(!is_wp_error($r));$session=$r->get_data()['session'];check(preg_match('/^[0-9]+:[a-zA-Z0-9]{43}$/D',$session));});
test('Missing and forged sessions rejected',function()use($u){failed(A::session(request()),401);failed(A::session(request(['session'=>$u->ID.':'.str_repeat('a',43)])),401);});
test('Valid session exposes only own name and email, no entries or documents',function()use(&$session,$u){$r=A::session(request(['session'=>$session]));check(!is_wp_error($r));$d=$r->get_data();check(array_keys($d)===['customer','approved']);check($d['customer']['email']===$u->user_email);});
test('Session cannot switch identity by changing user ID',function()use(&$session,$admin){[, $token]=explode(':',$session);failed(A::session(request(['session'=>$admin->ID.':'.$token])),401);});
test('Sign-out revokes the server session',function()use(&$session){check(!is_wp_error(A::logout(request(['session'=>$session]))));failed(A::session(request(['session'=>$session])),401);});
test('Suspension revokes access immediately even before session expiry',function()use($u){$r=A::login(request(['email'=>$u->user_email,'password'=>'new-synthetic-password-123']));$s=$r->get_data()['session'];update_user_meta($u->ID,A::STATUS,'suspended');failed(A::session(request(['session'=>$s])),401);update_user_meta($u->ID,A::STATUS,'approved');});
test('Global disable denies requests with otherwise valid sessions',function()use($u,$client){$r=A::login(request(['email'=>$u->user_email,'password'=>'new-synthetic-password-123']));update_option(A::OPTION,false);failed(A::dispatch('session',request(['session'=>$r->get_data()['session'],'client'=>$client])),503);update_option(A::OPTION,true);});
test('WordPress administrators cannot use the customer session endpoint',function()use($admin){failed(A::login(request(['email'=>$admin->user_email,'password'=>'password'])),401);});
test('Recovery does not reveal unknown, pending or approved email status',function()use($u){$a=A::forgot(request(['email'=>'missing@example.invalid']))->get_data();$b=A::forgot(request(['email'=>$u->user_email]))->get_data();check($a===$b);});
test('Rate limit increments atomically and denies excess attempts',function(){check(A::limit('test-rate',2,900));check(A::limit('test-rate',2,900));check(!A::limit('test-rate',2,900));});
file_put_contents('/tests/results.json',json_encode(['pass'=>true,'count'=>count($results),'tests'=>$results,'wordpress'=>get_bloginfo('version'),'emailsIntercepted'=>count($mail)],JSON_PRETTY_PRINT));echo 'PASS '.count($results).' account checks';
