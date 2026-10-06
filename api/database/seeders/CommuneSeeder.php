<?php

namespace Database\Seeders;

use App\Models\Commune;
use Illuminate\Database\Seeder;

class CommuneSeeder extends Seeder
{
    public function run(): void
    {
        $communes = [
            // Alibori
            ['nom' => 'Banikoara', 'departement' => 'Alibori'],
            ['nom' => 'Gogounou', 'departement' => 'Alibori'],
            ['nom' => 'Kandi', 'departement' => 'Alibori'],
            ['nom' => 'Karimama', 'departement' => 'Alibori'],
            ['nom' => 'Malanville', 'departement' => 'Alibori'],
            ['nom' => 'Ségbana', 'departement' => 'Alibori'],

            // Atacora
            ['nom' => 'Boukoumbé', 'departement' => 'Atacora'],
            ['nom' => 'Cobly', 'departement' => 'Atacora'],
            ['nom' => 'Kérou', 'departement' => 'Atacora'],
            ['nom' => 'Kouandé', 'departement' => 'Atacora'],
            ['nom' => 'Matéri', 'departement' => 'Atacora'],
            ['nom' => 'Natitingou', 'departement' => 'Atacora'],
            ['nom' => 'Péhunco', 'departement' => 'Atacora'],
            ['nom' => 'Tanguiéta', 'departement' => 'Atacora'],
            ['nom' => 'Toucountouna', 'departement' => 'Atacora'],

            // Atlantique
            ['nom' => 'Abomey-Calavi', 'departement' => 'Atlantique'],
            ['nom' => 'Allada', 'departement' => 'Atlantique'],
            ['nom' => 'Kpomassè', 'departement' => 'Atlantique'],
            ['nom' => 'Ouidah', 'departement' => 'Atlantique'],
            ['nom' => 'Sô-Ava', 'departement' => 'Atlantique'],
            ['nom' => 'Toffo', 'departement' => 'Atlantique'],
            ['nom' => 'Tori-Bossito', 'departement' => 'Atlantique'],
            ['nom' => 'Zè', 'departement' => 'Atlantique'],

            // Borgou
            ['nom' => 'Bembèrèkè', 'departement' => 'Borgou'],
            ['nom' => 'Kalalé', 'departement' => 'Borgou'],
            ['nom' => 'N’Dali', 'departement' => 'Borgou'],
            ['nom' => 'Nikki', 'departement' => 'Borgou'],
            ['nom' => 'Parakou', 'departement' => 'Borgou'],
            ['nom' => 'Pèrèrè', 'departement' => 'Borgou'],
            ['nom' => 'Sinendé', 'departement' => 'Borgou'],
            ['nom' => 'Tchaourou', 'departement' => 'Borgou'],

            // Collines
            ['nom' => 'Bantè', 'departement' => 'Collines'],
            ['nom' => 'Dassa-Zoumè', 'departement' => 'Collines'],
            ['nom' => 'Glazoué', 'departement' => 'Collines'],
            ['nom' => 'Ouessè', 'departement' => 'Collines'],
            ['nom' => 'Savalou', 'departement' => 'Collines'],
            ['nom' => 'Savè', 'departement' => 'Collines'],

            // Couffo
            ['nom' => 'Aplahoué', 'departement' => 'Couffo'],
            ['nom' => 'Djakotomey', 'departement' => 'Couffo'],
            ['nom' => 'Dogbo', 'departement' => 'Couffo'],
            ['nom' => 'Klouékanmè', 'departement' => 'Couffo'],
            ['nom' => 'Lalo', 'departement' => 'Couffo'],
            ['nom' => 'Toviklin', 'departement' => 'Couffo'],

            // Donga
            ['nom' => 'Bassila', 'departement' => 'Donga'],
            ['nom' => 'Copargo', 'departement' => 'Donga'],
            ['nom' => 'Djougou', 'departement' => 'Donga'],
            ['nom' => 'Ouaké', 'departement' => 'Donga'],

            // Littoral
            ['nom' => 'Cotonou', 'departement' => 'Littoral'],

            // Mono
            ['nom' => 'Athiémé', 'departement' => 'Mono'],
            ['nom' => 'Bopa', 'departement' => 'Mono'],
            ['nom' => 'Comè', 'departement' => 'Mono'],
            ['nom' => 'Grand-Popo', 'departement' => 'Mono'],
            ['nom' => 'Houéyogbé', 'departement' => 'Mono'],
            ['nom' => 'Lokossa', 'departement' => 'Mono'],

            // Ouémé
            ['nom' => 'Adjarra', 'departement' => 'Ouémé'],
            ['nom' => 'Adjohoun', 'departement' => 'Ouémé'],
            ['nom' => 'Aguégués', 'departement' => 'Ouémé'],
            ['nom' => 'Akpro-Missérété', 'departement' => 'Ouémé'],
            ['nom' => 'Avrankou', 'departement' => 'Ouémé'],
            ['nom' => 'Bonou', 'departement' => 'Ouémé'],
            ['nom' => 'Dangbo', 'departement' => 'Ouémé'],
            ['nom' => 'Porto-Novo', 'departement' => 'Ouémé'],
            ['nom' => 'Sèmè-Kpodji', 'departement' => 'Ouémé'],

            // Plateau
            ['nom' => 'Adja-Ouèrè', 'departement' => 'Plateau'],
            ['nom' => 'Ifangni', 'departement' => 'Plateau'],
            ['nom' => 'Kétou', 'departement' => 'Plateau'],
            ['nom' => 'Pobè', 'departement' => 'Plateau'],
            ['nom' => 'Sakété', 'departement' => 'Plateau'],

            // Zou
            ['nom' => 'Abomey', 'departement' => 'Zou'],
            ['nom' => 'Agbangnizoun', 'departement' => 'Zou'],
            ['nom' => 'Bohicon', 'departement' => 'Zou'],
            ['nom' => 'Covè', 'departement' => 'Zou'],
            ['nom' => 'Djidja', 'departement' => 'Zou'],
            ['nom' => 'Ouinhi', 'departement' => 'Zou'],
            ['nom' => 'Za-Kpota', 'departement' => 'Zou'],
            ['nom' => 'Zagnanado', 'departement' => 'Zou'],
            ['nom' => 'Zogbodomey', 'departement' => 'Zou'],
        ];

        Commune::insert($communes);
    }
}
