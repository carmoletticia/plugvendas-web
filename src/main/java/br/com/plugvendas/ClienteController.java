package br.com.plugvendas;

import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/clientes")
@CrossOrigin
public class ClienteController {

    private final ClienteRepository repository;

    public ClienteController(ClienteRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<Cliente> listar() {
        return repository.findAll();
    }

    @GetMapping("/{id}")
    public Cliente buscar(@PathVariable Integer id) {
        return repository.findById(id).orElse(null);
    }

    @PostMapping
    public Cliente cadastrar(@RequestBody Cliente cliente) {

        if (cliente.getTelefones() != null) {
            for (Telefone telefone : cliente.getTelefones()) {
                telefone.setCliente(cliente);
            }
        }

        if (cliente.getEnderecos() != null) {
            for (Endereco endereco : cliente.getEnderecos()) {
                endereco.setCliente(cliente);
            }
        }

        return repository.save(cliente);
    }

    @PutMapping("/{id}")
public Cliente atualizar(@PathVariable Integer id,
        @RequestBody Cliente dados) {

    return repository.findById(id).map(cliente -> {

        cliente.setNomeCliente(dados.getNomeCliente());
        cliente.setCpf(dados.getCpf());
        cliente.setEmail(dados.getEmail());

        // Atualizar telefone
        if (dados.getTelefones() != null && !dados.getTelefones().isEmpty()) {

            cliente.getTelefones().clear();

            for (Telefone telefone : dados.getTelefones()) {
                telefone.setCliente(cliente);
                cliente.getTelefones().add(telefone);
            }
        }

        // Atualizar endereço
        if (dados.getEnderecos() != null && !dados.getEnderecos().isEmpty()) {

            cliente.getEnderecos().clear();

            for (Endereco endereco : dados.getEnderecos()) {
                endereco.setCliente(cliente);
                cliente.getEnderecos().add(endereco);
            }
        }

        return repository.save(cliente);

    }).orElse(null);
}
}