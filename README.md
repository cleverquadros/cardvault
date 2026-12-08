# CardVault — página do fichário compartilhado

Esta pasta é uma página simples (um único arquivo, `index.html`) que mostra um fichário do CardVault.
O fichário vai **dentro do próprio link**, depois do `#`. O navegador **não envia** essa parte para o servidor,
então a página só precisa ser um arquivo hospedado em algum lugar. Não há conta, servidor nem token.

- `index.html` — a página pronta (fonte Nunito e código embutidos; nada é baixado de fora, só as imagens das cartas).
- `index.template.html` + `codec.js` — os fontes usados para gerar o `index.html` (só se quiser mexer no visual).
- `test/` — links de exemplo e um decodificador em Node (`node test/decode-node.js test/sample-demo.txt`).

## Como publicar no GitHub Pages (de graça)

1. Entre no GitHub (github.com) com a sua conta e clique em **New repository**.
2. Nome: **cardvault**. Marque **Public**. Clique em **Create repository**.
3. Na página do repositório, clique em **uploading an existing file** (ou **Add file → Upload files**).
4. Envie o arquivo **`index.html`** desta pasta (pode enviar também este README). Clique em **Commit changes**.
5. Vá em **Settings → Pages**. Em **Build and deployment**, escolha **Deploy from a branch**, branch **main**, pasta **/ (root)**. Salve.
6. Espere 1 ou 2 minutos e recarregue. Vai aparecer o endereço, algo como:
   `https://SEU-USUARIO.github.io/cardvault/`
   Abrir esse endereço sem nada depois do `#` mostra "Nenhum fichário neste link" — é normal.

## Como colocar o endereço no app

O endereço fica numa constante no código do app:

`app/src/main/java/com/cleverton/tcgcolecao/core/ShareCodec.kt`

```kotlin
const val BASE_URL = "https://<usuario>.github.io/cardvault/"
```

Troque `https://<usuario>.github.io/cardvault/` pelo endereço do passo 6 (com a barra no final) e gere o APK de novo.
Enquanto o endereço for o de exemplo, a janela "Compartilhar fichário" avisa isso.

## Idioma da carta (v2.5)

Desde a versão 2.5 do app, o link pode levar o idioma de cada carta. A página mostra a etiqueta **JP** (japonês), **KR** (coreano) ou **PT** (português) no canto da carta. Inglês não tem etiqueta.
Quando o preço vem de outra versão da carta (por exemplo, o preço da versão em inglês para uma carta japonesa), aparece a etiqueta **ref. EN** ou **ref. JP**: é só uma referência, não o valor daquela carta.
Links gerados por versões antigas continuam abrindo normalmente (as cartas aparecem como inglês).

## Privacidade

**Quem tiver o link vê a coleção** (cartas, quantidades, preços do dia e cotação). O link não tem senha.
Mande só para quem você quer mostrar. Para "despublicar" um link não dá: ele continua funcionando enquanto a página existir.
Apagar o repositório ou desligar o Pages derruba todos os links.

## Tamanho do link

O app avisa se o link passar de 8.000 caracteres. Medidas (veja `test/url-lengths*.txt`):

| Cartas | Coleção com cartas repetidas de 7 tipos | Coleção com todas as cartas diferentes |
|---|---|---|
| 100 | 1.237 caracteres | 4.865 caracteres |
| 500 | 3.784 caracteres | 19.994 caracteres |
| 1.000 | 6.744 caracteres | 37.088 caracteres |

Links muito longos podem ser cortados por alguns apps de mensagem. Nesse caso, compartilhe só um filtro (um jogo).
