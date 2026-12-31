<?php
namespace App\Services;
use App\Models\{BusinessDocument as Doc,BusinessImportRecord};
use App\Support\FixedDecimal as D;
class BusinessRegister
{
    public function current(int $store,int $user): ?Doc {return Doc::where('store_id',$store)->where('type','register')->where('origin','native')->get()->first(fn($d)=>($d->payload['status']??'')==='open'&&(int)($d->payload['open_user_id']??0)===$user);}
    public function summary(Doc $register): array
    {
        $p=$register->payload;$opening=D::units((string)($p['opening_amount']??'0'),2);$in=0;$out=0;$transactions=[];
        if($register->origin==='vicky-original'){
            $ids=BusinessImportRecord::where('store_id',$register->store_id)->where('source_table','vicky_pos_sales')->get()->filter(fn($r)=>(string)($r->payload['register_session_id']??'')===$register->external_id)->pluck('source_id')->all();
            foreach(BusinessImportRecord::where('store_id',$register->store_id)->where('source_table','vicky_pos_sale_payments')->get() as $r){$v=$r->payload;if(in_array((string)$v['pos_sale_id'],$ids,true)&&$v['method']==='cash'){$amount=D::units((string)$v['amount'],2);$in+=$amount;$transactions[]=['reference'=>'Original receipt '.$v['pos_sale_id'],'amount'=>D::format($amount,2),'type'=>'sale-payment'];}}
        }
        foreach(Doc::where('store_id',$register->store_id)->whereIn('type',['sale-payment','invoice-payment','refund','payment-reversal'])->where('origin','native')->get() as $d){$v=$d->payload;if(($v['register_id']??null)!==$register->external_id||($v['method']??'')!=='cash')continue;$amount=D::units((string)($d->type==='refund'?$v['cash_amount']:$v['amount']),2);if(in_array($d->type,['refund','payment-reversal'],true))$out+=$amount;else$in+=$amount;$transactions[]=['reference'=>$d->external_id,'amount'=>D::format($amount,2),'type'=>$d->type];}
        $expected=$opening+$in-$out;$closing=isset($p['closing_amount'])?D::units((string)$p['closing_amount'],2):null;
        return ['opening'=>D::format($opening,2),'cash_in'=>D::format($in,2),'cash_out'=>D::format($out,2),'expected'=>D::format($expected,2),'counted'=>$closing===null?null:D::format($closing,2),'difference'=>$closing===null?null:D::format($closing-$expected,2),'transactions'=>$transactions];
    }
}
