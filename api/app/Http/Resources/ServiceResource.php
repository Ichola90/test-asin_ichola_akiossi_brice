<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\Service */
class ServiceResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'          => $this->id,
            'code'        => $this->code,
            'libelle'     => $this->libelle,
            'description' => $this->description,
            'mots_cles'   => $this->mots_cles,
            'icone'       => $this->icone,
            'ordre'       => $this->ordre,
            'actif'       => $this->actif,
            'created_at'  => $this->created_at,
            'updated_at'  => $this->updated_at,
        ];
    }
}
