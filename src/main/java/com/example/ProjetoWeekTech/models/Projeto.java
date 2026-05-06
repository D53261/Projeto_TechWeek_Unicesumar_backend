package com.example.ProjetoWeekTech.models;

@Entity
@Table(name = "projetos")
@Data
@ToString
public class Projeto {
    @Id @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "nome", nullable = false)
    private String nome;

    @Column(name = "ra")
    private String ra;

    @Column(name = "nome_projeto", nullable = false)
    private String nomeProjeto;

    @Column(name = "descricao", nullable = false)
    private String descricao;
}
