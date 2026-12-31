<?php
namespace Database\Factories;
use App\Models\Plan;
use Illuminate\Database\Eloquent\Factories\Factory;
class PlanFactory extends Factory
{
    protected $model=Plan::class;
    public function definition():array
    {
        return ['name'=>fake()->unique()->bothify('Test plan ####-????'),'price'=>10,'yearly_price'=>100,'duration'=>'monthly','max_stores'=>5,'max_users_per_store'=>10,'max_products_per_store'=>500,'themes'=>['enzo'],'is_plan_enable'=>'on','is_default'=>false];
    }
}
