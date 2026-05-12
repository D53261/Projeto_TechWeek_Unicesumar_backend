package com.example.ProjetoWeekTech.controllers.participantes;

import com.example.ProjetoWeekTech.models.Participantes;
import com.example.ProjetoWeekTech.services.ParticipantesService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/participantes")
@RequiredArgsConstructor
public class ParticipantesController {
    private final ParticipantesService service;

    @CrossOrigin(origins = "*")
    @PostMapping
    public ResponseEntity<?> salvar(@RequestBody Participantes participante) {
        try {
            Participantes salvo = service.salvar(participante);
            return ResponseEntity.status(HttpStatus.CREATED).body(salvo);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("mensagem", e.getMessage()));
        }
    }

    @CrossOrigin(origins = "*")
    @GetMapping("/{id}")
    public ResponseEntity<ParticipantesDTO> buscarPorId(@PathVariable String id) {
        UUID idParticipante = UUID.fromString(id);
        Optional<Participantes> participanteOpcional = service.buscarPorId(idParticipante);
        if (!participanteOpcional.isPresent()) {
            Participantes participantes = participanteOpcional.get();
            ParticipantesDTO dto = new ParticipantesDTO(
                    participantes.getId(),
                    participantes.getNome(),
                    participantes.getEmail(),
                    participantes.getRa(),
                    participantes.isCoffe(),
                    participantes.getCurso(),
                    participantes.getSerie()
            );
            return ResponseEntity.ok(dto);
        }
        return ResponseEntity.notFound().build();
    }

    @CrossOrigin(origins = "*")
    @PostMapping("/coffe-break")
    public ResponseEntity<?> mudarCoffeeBreak(@RequestBody CoffeeRequestDTO coffeeRequestDTO) {

        Optional<Participantes> participanteOpcional =
                service.buscarPorNomeAndEmail(coffeeRequestDTO.getNome(), coffeeRequestDTO.getEmail());

        if (participanteOpcional.isPresent()) {

            Participantes participante = participanteOpcional.get();

            participante.setCoffe(true);

            service.salvar(participante);

            ParticipantesDTO dto = new ParticipantesDTO(
                    participante.getId(),
                    participante.getNome(),
                    participante.getEmail(),
                    participante.getRa(),
                    participante.isCoffe(),
                    participante.getCurso(),
                    participante.getSerie()
            );

            return ResponseEntity.ok(dto);
        }

        return ResponseEntity.notFound().build();
    }

    @CrossOrigin(origins = "*")
    @GetMapping
    public ResponseEntity<List<ParticipantesDTO>> buscarTodos() {
        return ResponseEntity.ok(service.buscarTodos().stream().map(participantes -> new ParticipantesDTO(
                participantes.getId(),
                participantes.getNome(),
                participantes.getEmail(),
                participantes.getRa(),
                participantes.isCoffe(),
                participantes.getCurso(),
                participantes.getSerie()
        )).toList());
    }
}
