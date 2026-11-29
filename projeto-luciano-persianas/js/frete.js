import * as utils from "./utils.js";

export function calcularFrete(cep, subtotal){
    if (subtotal >= 500) {
        return utils.formatarMoeda(0);
    }

    const cepNumerico = cep.replace(/\D/g, "");

    if (cepNumerico.length !== 8) {
        throw new Error("CEP inválido.");
    }

    const prefixo = Number(cepNumerico.slice(0, 2));

    let preco;
    
    const faixasFrete = {
        sul : 15,
        sudeste : 20,
        centroOeste : 25,
        nordeste : 35,
        norte : 40
    }

    if (prefixo >= 80 && prefixo <= 99) {
        preco = faixasFrete.sul;

    } else if (prefixo >= 1 && prefixo <= 39) {
        preco = faixasFrete.sudeste;

    } else if (prefixo >= 70 && prefixo <= 79) {
        preco = faixasFrete.centroOeste;

    } else if (prefixo >= 40 && prefixo <= 65) {
        preco = faixasFrete.nordeste;

    } else if (prefixo >= 66 && prefixo <= 69) {
        preco = faixasFrete.norte;

    } else {
        throw new Error("Não foi possível identificar a região do CEP.");
    }

    return utils.formatarMoeda(preco);
}

