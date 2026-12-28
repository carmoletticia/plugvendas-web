
package br.com.plugvendas;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/vendas")
@CrossOrigin
public class VendaController {

    private final VendaRepository vendaRepository;
    private final ProdutoRepository produtoRepository;

    public VendaController(
            VendaRepository vendaRepository,
            ProdutoRepository produtoRepository) {
        this.vendaRepository = vendaRepository;
        this.produtoRepository = produtoRepository;
    }

    @GetMapping
    public List<Venda> listar() {
        return vendaRepository.findAll();
    }

    @PostMapping
    @Transactional
    public Venda cadastrar(@RequestBody Venda venda) {

        if (venda.getNomeCliente() == null
                || venda.getNomeCliente().trim().isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Selecione um cliente.");
        }

        if (venda.getItens() == null || venda.getItens().isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Adicione produtos à venda.");
        }

        BigDecimal total = BigDecimal.ZERO;

        for (ItemVenda item : venda.getItens()) {

            if (item.getProduto() == null
                    || item.getProduto().getId() == null) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Produto inválido.");
            }

            Produto produto = produtoRepository.findById(
                    item.getProduto().getId()
            ).orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Produto não encontrado."));

            Integer quantidade = item.getQuantidade();

            if (quantidade == null || quantidade <= 0) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Quantidade inválida.");
            }

            if (produto.getQuantidade() == null
                    || produto.getQuantidade() < quantidade) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Estoque insuficiente para " + produto.getNome());
            }

            BigDecimal preco = produto.getPreco();

            if (preco == null || preco.compareTo(BigDecimal.ZERO) < 0) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Preço inválido.");
            }

            BigDecimal subtotal = preco.multiply(
                    BigDecimal.valueOf(quantidade));

            item.setProduto(produto);
            item.setPrecoUnitario(preco);
            item.setSubtotal(subtotal);
            item.setVenda(venda);

            produto.setQuantidade(produto.getQuantidade() - quantidade);

            produtoRepository.save(produto);

            total = total.add(subtotal);
        }

        venda.setValorTotal(total);
        venda.setComissao(
                total.multiply(new BigDecimal("0.05"))
        );
        venda.setDataVenda(LocalDate.now());

        return vendaRepository.save(venda);
    }
}
