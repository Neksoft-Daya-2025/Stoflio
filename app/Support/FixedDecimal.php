<?php
namespace App\Support;
class FixedDecimal {
 public static function units($value,int $scale=6):int {if(!preg_match('/^(-?)(\d+)(?:\.(\d+))?$/',(string)$value,$m))throw new \InvalidArgumentException('Invalid decimal');$fraction=$m[3]??'';if(strlen(rtrim($fraction,'0'))>$scale)throw new \InvalidArgumentException('Unsupported decimal precision');$digits=ltrim($m[2].str_pad(substr($fraction,0,$scale),$scale,'0'),'0')?:'0';if(strlen($digits)>18)throw new \InvalidArgumentException('Decimal is too large');return ($m[1]==='-'?-1:1)*(int)$digits;}
 public static function format(int $units,int $scale=6):string {$negative=$units<0;$digits=str_pad((string)abs($units),$scale+1,'0',STR_PAD_LEFT);return ($negative?'-':'').substr($digits,0,-$scale).'.'.substr($digits,-$scale);}
}
