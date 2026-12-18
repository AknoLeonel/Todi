# Barbearia Todi: site

Página única, HTML/CSS/JS puros, sem build. A pasta `site/` sobe direto no Vercel.

## Publicar

1. No Vercel: **Add New → Project → importar** esta pasta `site/` (ou arrastar a pasta em vercel.com/new).
2. Framework: "Other". Sem comando de build. Pasta de saída: a própria raiz.
3. Ligar o domínio final e trocar `DOMINIO-DO-CLIENTE.pt` (ver TODO abaixo).

## Identidade visual

- **Paleta:** preto `#0b0b0b` / `#121212`, osso `#f4f1ea` e **um só destaque: ouro metálico** (`#c9a24a`, com o degradê `#f3d98b → #c9a24a → #8a6a24` para o brilho). Variáveis no topo do `css/style.css`.
- **Tipografia (2 famílias Google):** Anton (títulos condensados) + Inter (texto, e as letras em arco do selo).
- **Logótipo:** o "Todi" manuscrito está vetorizado em `img/logo-todi-script.svg` e vai **inline** no `index.html` (símbolo `#todi` para cabeçalho/rodapé e uma cópia no selo do hero, que se desenha). "BARBEARIA" e "CABELO & BARBA" são texto SVG em arco (`<textPath>`), como nos cartões e no poste.
- **Adereços:** navalha, tesoura e máquina desenhadas em SVG com degradês metálicos (sem imagens extra).
- **Debrum "correio aéreo"** dos cartões de visita: repetido no bilhete de marcação e no topo do rodapé, em ouro/osso/preto.

## Fotos usadas (`img/`)

Todas vêm das fotos do cliente, já recortadas e otimizadas (são pequenas, 380–640 px; por isso nenhuma aparece com mais de ~640 px de largura).

| Ficheiro | Onde aparece |
|---|---|
| `barba.jpg` | Hero (moldura em arco, pré-carregada) e galeria |
| `interior.jpg` | Fundo escurecido do hero e galeria |
| `equipa.jpg` | Secção "A equipa" (a preto e branco) e imagem de partilha (OG) provisória |
| `corte.jpg` | "A equipa" (foto pequena) e galeria |
| `barbeiros.jpg`, `bancada.jpg`, `maquinas.jpg` | Galeria |
| `fachada.jpg`, `poste.jpg` | Secção "A casa" |
| `cartoes.jpg`, `equipa-trabalho.jpg` | Referência de marca (não usadas na página) |

Ao trocar uma foto, mantenha o nome do ficheiro e atualize `width`/`height` e o `alt` no `index.html`.

## Trocar textos e preços

- Tudo está no `index.html`, por secções comentadas (`<!-- ===== 3. Serviços ===== -->` etc.).
- **Preços:** em cada cartão de serviço, substituir `Preço no WhatsApp` pelo valor (ex.: `12 €`). Apagar o comentário TODO ao lado.
- **Serviços na marcação:** os botões `data-service="..."` em `#booking` têm de ter o mesmo nome dos cartões (`data-pick="..."`).
- **Horário:** está no texto (hero, "A casa", FAQ e rodapé), no JSON-LD do `<head>` e em `js/main.js` (`OPEN_RANGES`, que gera as horas da marcação). Mudar todos.
- **Telefones:** principal/WhatsApp `+351 934 251 905` (`tel:+351934251905`, `wa.me/351934251905`, constante `WHATSAPP` no JS); segundo número `+351 910 394 586` (`tel:+351910394586`, também no `contactPoint` do JSON-LD).

## Como funciona a marcação

Sem servidor: o cliente escolhe serviço, dia (próximos 14 dias abertos, domingos fora) e hora (de 30 em 30 min dentro do horário real; horas já passadas de hoje ficam riscadas), escreve o nome e o botão abre o WhatsApp com a mensagem pronta:
"Olá! Queria marcar Corte + barba para sábado, 20/12 às 10:30. Nome: João". A barbearia confirma pelo WhatsApp.

## Motion

- **Entrada (≤ 2,2 s):** o "Todi" desenha-se com traço dourado e enche a osso; os arcos "BARBEARIA" / "CABELO & BARBA" rodam para o lugar; o título "Barbearia em Setúbal" sobe linha a linha por trás de uma máscara; a foto abre de baixo para cima e os adereços entram. Um toque ou tecla salta a entrada; o conteúdo nunca fica bloqueado.
- **Brilho dourado** que atravessa o logótipo e os botões principais a cada ~6 s.
- **Scroll:** fotos reveladas com cortina (clip-path), parallax em 2–3 camadas (adereços e fotos pequenas), faixa gigante "CORTE · BARBA · DEGRADÊ · DESDE 2018 · SETÚBAL" que acelera e muda de sentido com a velocidade do scroll, barra de progresso dourada no topo e postes de barbeiro animados como divisores.
- **Números e estrelas:** 5,0 e 505 contam ao aparecer; as estrelas enchem-se uma a uma.
- **Microinterações:** botões magnéticos (rato) e com pressão ao tocar, chips que "saltam" ao escolher, horas que entram em cascata, e uma tesoura que corta a linha do bilhete quando a marcação fica completa.
- **Galeria:** inclinação 3D ao passar o rato e lightbox acessível (teclado ←/→/Esc e deslizar no telemóvel).
- Um só ciclo `requestAnimationFrame` + `IntersectionObserver`; só se anima `transform`, `opacity`, `clip-path` e traço SVG. Tudo desligado com "reduzir movimento"; sem JavaScript o conteúdo aparece todo.

## TODO para o cliente / antes de publicar

1. **Domínio:** trocar `https://DOMINIO-DO-CLIENTE.pt` em `index.html` (canonical, Open Graph, Twitter, JSON-LD), `robots.txt` e `sitemap.xml`.
2. **Preçário:** pedir os preços (estão só nos destaques do Instagram). Até lá aparece "Preço no WhatsApp".
3. **Faixa 15–20 €:** confirmar se pode aparecer a linha "Faixa de preço indicada nas avaliações do Google: 15–20 €"; se não, apagar.
4. **Lista de serviços:** confirmar Corte, Barba, Corte + barba, Corte infantil (e acrescentar outros, se existirem) e as descrições curtas.
5. **Corte infantil:** confirmar se fazem e se há idade mínima (FAQ e JSON-LD FAQPage).
6. **Sem marcação:** confirmar se aceitam clientes sem marcação (FAQ "Preciso de marcar?").
7. **Pagamentos:** confirmar MB Way / multibanco / numerário e atualizar a FAQ (também no JSON-LD FAQPage).
8. **Ano de abertura (2018)** e a apresentação "barbearia brasileira": confirmar (hero, faixa, "A casa", `foundingDate` no JSON-LD).
9. **TikTok:** confirmar o endereço `https://www.tiktok.com/@barbeariatodi` (rodapé e `sameAs`).
10. **Link das avaliações Google:** trocar o link de pesquisa do Google Maps pelo link direto das avaliações da ficha (secção "Avaliações" e ícone Google do rodapé).
11. **Imagem de partilha:** criar `img/og.jpg` (1200×630) e trocar `og:image` / `twitter:image` (hoje usam `img/equipa.jpg`).
12. **Fotos em alta resolução:** pedir os originais das fotos (as atuais têm 380–640 px) para ganhar nitidez em ecrãs grandes.
13. **Logótipo vetorial:** pedir o ficheiro original do logótipo (AI/SVG/PDF). O traço atual foi vetorizado a partir de uma foto dos cartões.
14. **Nota Google:** 5,0 com 505 avaliações (dados do briefing). Atualizar o texto e o `aggregateRating` quando os números mudarem.
15. **Consentimento:** pode ser empresário em nome individual; confirmar antes de publicar com o nome e os telefones.

## Demonstração do motion
Se o computador tiver "reduzir movimento" ligado (Windows: Definições > Acessibilidade > Efeitos visuais > Efeitos de animação desligado), o site mostra a versão estática. Para demonstrar, abra com `?motion=1` no fim do endereço (ex.: http://localhost:8765/barbearia-todi/site/?motion=1).
