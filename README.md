# Likastorys

App web de figurinhas para Stories do Instagram. Funciona só com HTML, CSS e JavaScript, sem servidor e sem instalação.

## O que tem nesta primeira versão
- **Figurinhas:** cerca de 50 figurinhas prontas, separadas por nicho (imóveis, beleza, loja e moda, comida, fitness e engajamento), com busca e favoritos.
- **Criar:** editor com 10 modelos (pílula, preço, balão, carimbo, faixa, botão, contador, selo, bilhete e neon), textos, fontes, ícones, cores, contorno branco, sombra, ponto de luz e inclinação.
- **Story:** montagem 1080×1920 com foto de fundo da galeria, figurinhas que você arrasta, aumenta e gira, e salvamento da imagem pronta.
- **Agenda:** lista do que postar e quando, com uma ideia de story do dia por nicho.
- **Plano:** escolha do nicho e a tela do plano Pro (o pagamento ainda não está ligado).

Para usar uma figurinha: **Enviar pro Instagram** (abre o compartilhamento do celular), **Copiar** (depois cole no story) ou **Salvar imagem**.

Tudo o que a pessoa cria fica guardado no próprio aparelho (localStorage). Não há contas nem cobrança nesta versão.

## Como publicar no GitHub Pages
1. Entre em github.com e crie um repositório novo chamado `likastorys`, marcado como **Public**.
2. No repositório, clique em **Add file > Upload files** e envie todos os arquivos desta pasta: `index.html`, `styles.css`, `app.js`, `manifest.json`, `icon.svg`, `sw.js` e `README.md`. Clique em **Commit changes**.
3. Vá em **Settings > Pages**. Em **Source**, escolha **Deploy from a branch**, depois a branch **main** e a pasta **/ (root)**. Clique em **Save**.
4. Em um ou dois minutos o app fica no ar em `https://SEU-USUARIO.github.io/Likastorys/`.

No celular, abra o link e use **Adicionar à tela de início** para ele abrir como um app.

## Arquivos
| Arquivo | Para que serve |
|---|---|
| index.html | Estrutura das telas |
| styles.css | Visual |
| app.js | Figurinhas, editor, montagem do story e agenda |
| manifest.json e icon.svg | Nome e ícone quando instalado no celular |
| sw.js | Deixa o app abrir sem internet depois da primeira visita |
