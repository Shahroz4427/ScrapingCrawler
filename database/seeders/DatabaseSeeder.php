<?php

namespace Database\Seeders;

// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // \App\Models\User::factory(10)->create();

        // \App\Models\User::factory()->create([
        //     'name' => 'Test User',
        //     'email' => 'test@example.com',
        // ]);

        DB::table('users')->insert([
            'name' => 'Super Admin',
            'email' => 'admin@info.com',
            'password' => '$2y$10$OUePcdEqaI/W88vQE2GYj.DQQTk68DaWNky8ZnX6ArwOPTlVrHTR6', 
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }
}
