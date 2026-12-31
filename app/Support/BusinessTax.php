<?php
namespace App\Support;
class BusinessTax {
 public static function calculate(int $net,string $code):array {$rate=match($code){'NL21','RC_NL','RC_EU','RC_NON_EU'=>21,'NL9'=>9,'NL0','RC_SALE'=>0,default=>throw new \InvalidArgumentException('Unsupported VAT code')};$reverse=str_starts_with($code,'RC_');$vat=intdiv($net*$rate+50,100);return ['net'=>$net,'vat'=>$vat,'gross'=>$net+($reverse?0:$vat),'reverse'=>$reverse];}
}
