<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\TypeDemandeResource;
use App\Models\TypeDemande;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;

class TypeDemandeController extends Controller
{
    private const PER_PAGE_DEFAULT = 12; // = PAGE_SIZE du front (multiple de 3 et 4)
    private const PER_PAGE_MAX = 48;

    // Pliage des accents côté SQL (sans extension `unaccent`) : « Résidence » trouve « residence ».
    private const ACCENTS = 'àâäáãåçéèêëíìîïñóòôöõúùûüýÿœæÀÂÄÁÃÅÇÉÈÊËÍÌÎÏÑÓÒÔÖÕÚÙÛÜÝ';
    private const SANS_ACCENTS = 'aaaaaaceeeeiiiinooooouuuuyyoaAAAAAACEEEEIIIINOOOOOUUUUY';

    /**
     * GET /api/types-demande
     * ?q=  &statut[]=disponible|indisponible  &services[]=<code>  &frais[]=Gratuit|Payant
     * &page=  &per_page=
     * Groupes combinés en ET, valeurs d'un même groupe en OU (comme le front).
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $data = $request->validate([
            'q' => ['nullable', 'string', 'max:100'],
            'statut' => ['nullable', 'array'],
            'statut.*' => ['in:disponible,indisponible'],
            'services' => ['nullable', 'array'],
            'services.*' => ['string', 'max:255'],
            'frais' => ['nullable', 'array'],
            'frais.*' => ['in:Gratuit,Payant'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:' . self::PER_PAGE_MAX],
        ]);

        $query = TypeDemande::query()
            ->join('services', 'services.id', '=', 'types_demande.service_id')
            ->where('services.actif', true)
            ->select('types_demande.*')
            ->with(['service:id,code,libelle', 'pieces']);

        // Statut (types_demande.actif). Les deux cochés = pas de filtre.
        $statuts = array_values(array_unique($data['statut'] ?? []));
        if (count($statuts) === 1) {
            $query->where('types_demande.actif', $statuts[0] === 'disponible');
        }

        if (! empty($data['services'])) {
            $query->whereIn('services.code', $data['services']);
        }

        $frais = array_values(array_unique($data['frais'] ?? []));
        if (count($frais) === 1) {
            $frais[0] === 'Gratuit'
                ? $query->where('types_demande.frais', 0)
                : $query->where('types_demande.frais', '>', 0);
        }

        $this->appliquerRecherche($query, $data['q'] ?? '');

        return TypeDemandeResource::collection(
            $query->orderBy('types_demande.id')
                ->paginate($data['per_page'] ?? self::PER_PAGE_DEFAULT)
                ->withQueryString()
        );
    }

    /** GET /api/types-demande/filtres : options de la sidebar (services qui ont au moins une démarche). */
    public function filtres(): JsonResponse
    {
        // Requête directe : indépendante du modèle Service de l'application.
        $services = DB::table('services')
            ->where('actif', true)
            ->whereExists(function ($q) {
                $q->select(DB::raw(1))
                    ->from('types_demande')
                    ->whereColumn('types_demande.service_id', 'services.id');
            })
            ->orderBy('libelle')
            ->get(['code', 'libelle']);

        return response()->json([
            'services' => $services,
            'statuts' => [
                ['value' => 'disponible', 'label' => 'Disponible'],
                ['value' => 'indisponible', 'label' => 'Indisponible'],
            ],
            'frais' => ['Gratuit', 'Payant'],
        ]);
    }

    /** Chaque mot doit se trouver dans libellé, description, code, service, mots-clés ou statut. */
    private function appliquerRecherche($query, string $terme): void
    {
        $mots = preg_split('/\s+/', $this->plier($terme), -1, PREG_SPLIT_NO_EMPTY);
        if (! $mots) {
            return;
        }

        $cible = "lower(translate(concat_ws(' ',
            types_demande.libelle,
            types_demande.description,
            replace(types_demande.code, '_', ' '),
            services.libelle,
            services.mots_cles,
            case when types_demande.actif then 'disponible' else 'indisponible' end
        ), ?, ?))";

        foreach ($mots as $mot) {
            $motEchappe = addcslashes($mot, '!%_'); // ! sert de caractère d'échappement
            $query->whereRaw("$cible like ? escape '!'", [
                self::ACCENTS,
                self::SANS_ACCENTS,
                "%{$motEchappe}%",
            ]);
        }
    }

    private function plier(string $texte): string
    {
        $from = mb_str_split(self::ACCENTS);
        $to = mb_str_split(self::SANS_ACCENTS);

        return mb_strtolower(strtr(trim($texte), array_combine($from, $to)));
    }
}
