<?php
namespace App\Services;
use App\Models\{BusinessDocument as Doc, BusinessImportMapping, CustomPage, Customer, Store};
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class BusinessContent
{
    public const FIELDS=[
        'faq'=>['question'=>'text','answer'=>'long','category_id'=>'faq-category'],
        'faq-category'=>['name'=>'text','description'=>'long','order'=>'number'],
        'testimonial'=>['name'=>'text','company'=>'text','content'=>'long','image'=>'image'],
        'gallery'=>['name'=>'text','description'=>'long','image'=>'image','order'=>'number'],
        'gallery-content'=>['reference_id'=>'gallery','images'=>'json'],
        'brand'=>['name'=>'text','description'=>'long','logo'=>'image','website'=>'url'],
        'tag'=>['name'=>'text','description'=>'long'],
        'vendor'=>['name'=>'text','company'=>'text','email'=>'email','phone'=>'text','address'=>'text','city'=>'text','zip_code'=>'text','country'=>'text','kvk_number'=>'text','tax_id'=>'text','description'=>'long','content'=>'long','logo'=>'image','cover_image'=>'image'],
        'vendor-profile'=>['customer_id'=>'customer','bank_info'=>'long','tax_info'=>'long','signature'=>'long','payout_payment_method'=>'text'],
        'contact'=>['name'=>'text','email'=>'email','phone'=>'text','subject'=>'text','content'=>'long','reply'=>'long'],
        'page'=>['title'=>'text','slug'=>'slug','content'=>'long','meta_title'=>'text','meta_description'=>'long','show_in_navigation'=>'boolean'],
    ];

    /** A small HTML allowlist keeps imported editorial markup without executable content. */
    public static function html(string $html): string
    {
        $dom=new \DOMDocument();$old=libxml_use_internal_errors(true);$dom->loadHTML('<?xml encoding="UTF-8"><div id="safe-root">'.$html.'</div>',LIBXML_HTML_NOIMPLIED|LIBXML_HTML_NODEFDTD);libxml_clear_errors();libxml_use_internal_errors($old);
        $allowed=['div','p','br','strong','b','em','i','h2','h3','h4','ul','ol','li','blockquote','a','img','span'];
        $walk=function($node)use(&$walk,$allowed){foreach(iterator_to_array($node->childNodes) as $child){if($child instanceof \DOMElement){$tag=strtolower($child->tagName);if(!in_array($tag,$allowed,true)){$child->parentNode->removeChild($child);continue;}foreach(iterator_to_array($child->attributes) as $attr){$keep=($tag==='a'&&$attr->name==='href')||($tag==='img'&&in_array($attr->name,['src','alt'],true));if(!$keep||in_array($attr->name,['href','src'],true)&&!self::safeUrl($attr->value))$child->removeAttribute($attr->name);}if($tag==='a')$child->setAttribute('rel','noopener noreferrer');$walk($child);}elseif($child instanceof \DOMComment)$child->parentNode->removeChild($child);}};
        $root=$dom->getElementById('safe-root');if(!$root)return ''; $walk($root);$result='';foreach($root->childNodes as $child)$result.=$dom->saveHTML($child);return $result;
    }

    public static function safeUrl(string $url): bool {return (bool)preg_match('~^(https://[^\s<>]+|/(?!/)[^\s<>]*|mailto:[^\s<>]+)$~i',$url)&&!preg_match('/[\x00-\x20\\\\]/',$url);}

    public static function media(int $store,?string $url): ?string
    {
        if(!$url)return null;$path=$url;$host=parse_url($url,PHP_URL_HOST);
        if(in_array($host,['vickyfashionams.nl','www.vickyfashionams.nl'],true))$path=preg_replace('~^/storage/~','',parse_url($url,PHP_URL_PATH)??'');
        elseif(self::safeUrl($url))return str_starts_with($url,'mailto:')?null:$url;
        $owner=Store::findOrFail($store)->user_id;$media=\Spatie\MediaLibrary\MediaCollections\Models\Media::where('user_id',$owner)->where('custom_properties->vicky_original_path',$path)->first();return $media?parse_url($media->getUrl(),PHP_URL_PATH):null;
    }

    public function save(int $store,int $user,string $type,?int $id,array $data): Doc|CustomPage
    {
        return DB::transaction(function()use($store,$user,$type,$id,$data){Store::whereKey($store)->lockForUpdate()->firstOrFail();$life=new BusinessLifecycle;if(!isset(self::FIELDS[$type]))$life->fail('Unsupported content type.');$rules=['status'=>'required|in:draft,published,archived'];
            foreach(self::FIELDS[$type] as $key=>$kind)$rules[$key]=match($kind){'email'=>'nullable|email|max:255','url'=>'nullable|url:https|max:1000','boolean'=>'boolean','number'=>'nullable|integer|between:0,100000','json'=>'nullable|json|max:20000',default=>'nullable|string|max:'.($kind==='long'?50000:1000)};
            if($type==='page')$rules=array_merge($rules,['title'=>'required|string|max:255','slug'=>'nullable|string|max:255','meta_title'=>'nullable|string|max:255']);$valid=validator($data,$rules)->validate();$required=match($type){'faq'=>'question','page'=>'title','gallery-content'=>'reference_id',default=>'name'};if(in_array($required,array_keys(self::FIELDS[$type]),true)&&empty($valid[$required]))throw ValidationException::withMessages([$required=>'This field is required.']);
            foreach(self::FIELDS[$type] as $key=>$kind){if(!isset($valid[$key]))continue;if($kind==='image'&&$valid[$key]!==''&&!self::safeUrl($valid[$key]))throw ValidationException::withMessages([$key=>'Use an HTTPS or local media URL.']);if($kind==='long'&&!in_array($key,['bank_info','tax_info','signature','reply'],true))$valid[$key]=self::html($valid[$key]);if($kind==='json'){$images=json_decode($valid[$key],true);if(!is_array($images))throw ValidationException::withMessages([$key=>'Use a JSON array of media URLs.']);foreach($images as $image){$url=is_array($image)?($image['img']??$image['url']??''):$image;if(!is_string($url)||!self::safeUrl($url))throw ValidationException::withMessages([$key=>'Gallery images must use HTTPS or local media URLs.']);}$valid[$key]=$images;}}
            if($type==='faq'&&!empty($valid['category_id']))Doc::where('store_id',$store)->where('type','faq-category')->where('external_id',$valid['category_id'])->firstOrFail();if($type==='gallery-content')Doc::where('store_id',$store)->where('type','gallery')->where('external_id',$valid['reference_id'])->firstOrFail();
            if($type==='page'){$page=$id?CustomPage::where('store_id',$store)->lockForUpdate()->findOrFail($id):new CustomPage(['store_id'=>$store,'template'=>'default']);$valid['slug']=Str::slug($valid['slug']??$valid['title']);if(!$valid['slug']||CustomPage::where('store_id',$store)->where('slug',$valid['slug'])->when($id,fn($q)=>$q->where('id','!=',$id))->exists())throw ValidationException::withMessages(['slug'=>'Choose a unique page slug.']);$valid['status']=$valid['status']==='archived'?'private':$valid['status'];$before=$page->toArray();$page->fill($valid);$page->save();$life->create($store,$user,'content-revision','page-'.Str::uuid(),['native_page_id'=>$page->id,'before'=>$before,'after'=>$page->toArray(),'status'=>'saved']);return $page;}
            $doc=$id?Doc::where('store_id',$store)->where('type',$type)->lockForUpdate()->findOrFail($id):null;$p=array_merge($doc?->payload??[],$valid);
            if($type==='vendor'&&!$doc){$customer=Customer::where('store_id',$store)->findOrFail($data['customer_id']??null);if($this->vendorForCustomer($store,$customer->id))$life->fail('This customer already has a vendor profile. Edit the existing vendor.');$p['customer_id']=$customer->id;$p['native_customer_id']=true;$p['verification_status']='pending';$p['is_verified']=false;}
            if($type==='vendor-profile'&&!empty($valid['customer_id'])){Customer::where('store_id',$store)->findOrFail($valid['customer_id']);$p['native_customer_id']=true;}
            $reply=$type==='contact'?($valid['reply']??null):null;unset($p['reply']);
            if($doc)$life->update($doc,$user,$p,'content updated');else$doc=$life->create($store,$user,$type,'new-'.Str::uuid(),$p);
            if($reply)$life->create($store,$user,'contact-reply','reply-'.Str::uuid(),['contact_id'=>$doc->external_id,'recipient'=>$p['email']??'','content'=>$reply,'delivery_status'=>'saved_not_sent','status'=>'draft']);
            return $doc;
        });
    }

    public function verifyVendor(int $store,int $user,int $id,string $decision,string $reason): Doc
    {
        return DB::transaction(function()use($store,$user,$id,$decision,$reason){$vendor=Doc::where('store_id',$store)->where('type','vendor')->lockForUpdate()->findOrFail($id);if(!in_array($decision,['approved','rejected','suspended','pending'],true))throw ValidationException::withMessages(['decision'=>'Invalid vendor decision.']);$p=$vendor->payload;if($decision==='approved'&&(empty($p['company'])||empty($p['kvk_number'])))throw ValidationException::withMessages(['decision'=>'Company and KVK number are required before approval.']);$p['verification_status']=$decision;$p['is_verified']=$decision==='approved';$p['verification_note']=$reason;$p['verified_by']=$user;$p['verified_at']=now()->toDateTimeString();(new BusinessLifecycle)->update($vendor,$user,$p,'vendor '.$decision);return $vendor;});
    }

    public function vendorForCustomer(int $store,int $customer): ?Doc
    {
        $original=BusinessImportMapping::where('store_id',$store)->where('source_table','ec_customers')->where('target_id',$customer)->value('source_id');return Doc::where('store_id',$store)->where('type','vendor')->get()->first(fn($d)=>($d->payload['native_customer_id']??false)?(int)$d->payload['customer_id']===$customer:($original&&(string)($d->payload['customer_id']??'')===(string)$original));
    }
}
