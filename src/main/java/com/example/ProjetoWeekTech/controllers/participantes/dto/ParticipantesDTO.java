package com.example.ProjetoWeekTech.controllers.participantes.dto;

import com.example.ProjetoWeekTech.models.Participantes;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.UUID;

public record ParticipantesDTO (
        UUID id,

        @NotBlank(message = "O nome é obrigatório")
        @Size(min = 1, max = 255, message = "O nome deve conter entre 1 e 255 caracteres")
        String nome,

        @NotBlank(message = "O e-mail é obrigatório")
        @Size(min = 1, max = 255, message = "O e-mail deve conter entre 1 e 255 caracteres")
        String email,

        String ra,

        boolean coffeBreak
) {

    public Participantes mapear() {
        Participantes participantes = new Participantes();

        if (this.id != null) {
            participantes.setId(this.id);
        }

        participantes.setNome(this.nome);
        participantes.setEmail(this.email);
        participantes.setRa(this.ra);
        participantes.setCoffeBreak(this.coffeBreak);

        return participantes;
    }
}