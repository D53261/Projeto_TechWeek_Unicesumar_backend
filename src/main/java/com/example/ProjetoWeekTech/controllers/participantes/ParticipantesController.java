package com.example.ProjetoWeekTech.controllers.participantes;

import com.example.ProjetoWeekTech.controllers.participantes.dto.ParticipantesDTO;
import com.example.ProjetoWeekTech.models.Participantes;
import com.example.ProjetoWeekTech.repository.ParticipantesRepository;
import com.example.ProjetoWeekTech.services.ParticipantesService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/participantes")
@RequiredArgsConstructor
public class ParticipantesController {
    private final ParticipantesService service;

    @CrossOrigin(origins = "*")
    @PostMapping
    public ResponseEntity<Participantes> salvar(@RequestBody @Valid Participantes participantes) {
        service.salvar(participantes);
        return ResponseEntity.ok(participantes);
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
                    participantes.isCoffeBreak()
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
                participantes.isCoffeBreak()
        )).toList());
    }
}
