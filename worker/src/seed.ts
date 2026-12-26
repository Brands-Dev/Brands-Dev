import type { Project } from './lib/project-repo';

/**
 * Used only when Google Sheets isn't configured (local dev without credentials).
 * Mirrors the projects published on brandsdev.com.br; images live in /uploads.
 */
const fullPage = (path: string) => `<p><img src="/uploads/${path}" style="width: 100%;"></p>`;

export const SEED_PROJECTS: Project[] = [
  {
    id: '1',
    slug: 'gerador-de-certificado',
    titulo: 'Gerador de Certificado',
    categorias: ['angular'],
    tipoServico: 'Front-End',
    tecnologiaPrincipal: 'angular',
    ano: '2025',
    descricaoCurta: '',
    descricao:
      'Projeto desenvolvido durante o curso de Angular da Rocketseat, com foco na criação de um sistema de geração de certificados. A aplicação permitiu explorar na prática os fundamentos do Angular, como componentes, data binding, serviços e roteamento, construindo uma base sólida para o desenvolvimento Front-End moderno.',
    conteudo: `<h2>Sobre o projeto</h2>
<p>O <strong>Gerador de Certificado</strong> é uma aplicação desenvolvida como projeto prático durante o curso de Angular da <strong>Rocketseat</strong>. O objetivo principal foi aprender e aplicar os conceitos fundamentais do framework Angular de forma hands-on, saindo da teoria direto para a prática.</p>
<h2>O que foi aprendido</h2>
<p>Ao longo do desenvolvimento, foram trabalhados os seguintes conceitos:</p>
<ul>
  <li><strong>Componentização:</strong> criação e organização de componentes reutilizáveis</li>
  <li><strong>Data Binding:</strong> comunicação entre template e lógica do componente</li>
  <li><strong>Serviços e Injeção de Dependência:</strong> separação de responsabilidades</li>
  <li><strong>Roteamento:</strong> navegação entre páginas da aplicação</li>
  <li><strong>Diretivas:</strong> manipulação dinâmica do DOM com <code>*ngIf</code>, <code>*ngFor</code> e outras</li>
  <li><strong>TypeScript:</strong> tipagem e boas práticas no desenvolvimento com Angular</li>
</ul>
<h2>Resultado</h2>
<p>O projeto entregou um sistema funcional capaz de gerar certificados personalizados, consolidando o aprendizado dos fundamentos do Angular e proporcionando uma base sólida para projetos mais complexos no ecossistema Front-End.</p>`,
    imagemCapaUrl: '/uploads/gerador/gerador-thumbnail.png',
    imagemThumbnailUrl: '/uploads/gerador/gerador-thumbnail.png',
    linkProjeto: 'https://gerador-de-certificado-b0d469.netlify.app/',
    destaque: true,
  },
  {
    id: '2',
    slug: 'quicklist',
    titulo: 'Quicklist',
    categorias: ['angular'],
    tipoServico: 'Front-End',
    tecnologiaPrincipal: 'angular',
    ano: '2025',
    descricaoCurta: '',
    descricao:
      'Projeto de lista de compras desenvolvido com Angular, baseado em um layout do Figma da Rocketseat. Focado em aprimorar os fundamentos do framework após o projeto Gerador de Certificado, praticando componentização, gerenciamento de estado e interatividade na interface.',
    conteudo: `<h2>Sobre o projeto</h2>
<p>O <strong>Quick List</strong> é uma aplicação de lista de compras desenvolvida com <strong>Angular</strong>, tendo como base um layout disponibilizado pela <strong>Rocketseat no Figma</strong>. O projeto surgiu como continuação natural após o Gerador de Certificado, com o objetivo de aprimorar e consolidar os fundamentos do framework em um contexto mais próximo do dia a dia.</p>
<h2>O que foi praticado</h2>
<p>Com esse projeto, foi possível evoluir em conceitos já vistos e explorar novos:</p>
<ul>
  <li><strong>Fidelidade ao Figma:</strong> transformar um design real em código funcional</li>
  <li><strong>Componentização:</strong> estruturação da interface em componentes reutilizáveis</li>
  <li><strong>Gerenciamento de estado:</strong> controle da lista de itens de forma reativa</li>
  <li><strong>Interatividade:</strong> adição, remoção e marcação de itens na lista</li>
  <li><strong>Boas práticas Angular:</strong> organização do projeto e uso correto dos recursos do framework</li>
</ul>
<h2>Resultado</h2>
<p>Uma aplicação funcional e fiel ao design original, que consolidou o aprendizado em Angular e reforçou a capacidade de transformar protótipos em produtos reais.</p>`,
    imagemCapaUrl: '/uploads/quicklist/quicklist.png',
    imagemThumbnailUrl: '/uploads/quicklist/quicklist.png',
    linkProjeto: 'https://quicklist-b0d469.netlify.app/lista',
    destaque: true,
  },
  {
    id: '3',
    slug: 'lion',
    titulo: 'Lion',
    categorias: ['php', 'bootstrap'],
    tipoServico: 'Front-End',
    tecnologiaPrincipal: 'php',
    ano: '2024',
    descricaoCurta: '',
    descricao:
      'O projeto lion foi criado com o objetivo de aprimorar e aplicar os conhecimentos adquiridos, consolidando as habilidades atuais em um projeto prático. Busca-se explorar diferentes conceitos e técnicas, desde a concepção até a implementação, com o intuito de desenvolver uma solução robusta e funcional. Este projeto serve como um laboratório pessoal, permitindo a experimentação e o aperfeiçoamento contínuo das habilidades em desenvolvimento de software.',
    conteudo: fullPage('lion/full-page-lion.png'),
    imagemCapaUrl: '/uploads/lion/lion.webp',
    imagemThumbnailUrl: '/uploads/lion/lion.webp',
    linkProjeto: 'https://projetos.brandsdev.com.br/lion/',
    destaque: true,
  },
  {
    id: '4',
    slug: 'guinpec',
    titulo: 'Guinpec',
    categorias: ['wordpress', 'bootstrap'],
    tipoServico: 'Front-End',
    tecnologiaPrincipal: 'wordpress',
    ano: '2023',
    descricaoCurta: '',
    descricao:
      'O projeto Guinpec nasceu a partir de uma colaboração com uma amiga que precisava de um site para sua cliente. Recebi o layout em PSD e, através de uma estruturação cuidadosa em código, transformei a visão da cliente em um site totalmente funcional. Com o tempo, implementei aprimoramentos que elevaram a experiência do usuário, garantindo que o site não apenas atendessem às necessidades iniciais, mas também se destacasse no mercado.',
    conteudo: fullPage('guinpec/full-page-guinpec.png'),
    imagemCapaUrl: '/uploads/guinpec/guinpec.webp',
    imagemThumbnailUrl: '/uploads/guinpec/guinpec.webp',
    linkProjeto: 'https://guinpec.com/',
    destaque: true,
  },
  {
    id: '5',
    slug: 'mapa-dev-week',
    titulo: 'Mapa Dev Week',
    categorias: ['html-css'],
    tipoServico: 'Front-End',
    tecnologiaPrincipal: 'html5-css3',
    ano: '2022',
    descricaoCurta: '',
    descricao:
      'O Mapa Dev Week foi um projeto que surgiu em um evento especial de live coding com os irmãos gêmeos do Devs em Dobro, que se dedicam a ajudar iniciantes em programação. O projeto envolveu colaboração e criatividade, proporcionando um espaço para compartilhar conhecimento e experiências. A energia do evento e o aprendizado coletivo tornaram essa experiência única e memorável.',
    conteudo: fullPage('mapa-dev-week/mapa.webp'),
    imagemCapaUrl: '/uploads/mapa-dev-week/mapa.webp',
    imagemThumbnailUrl: '/uploads/mapa-dev-week/mapa.webp',
    linkProjeto: 'https://brandsdeveloper.github.io/MapaDevWeek/',
    destaque: false,
  },
  {
    id: '6',
    slug: 'cadastro-login',
    titulo: 'Cadastro e Login',
    categorias: ['html-css'],
    tipoServico: 'Front-End',
    tecnologiaPrincipal: 'html5-css3',
    ano: '2022',
    descricaoCurta: '',
    descricao:
      'O projeto de Cadastro e Login surgiu como um desafio durante um curso gratuito da Rocketseat. Essa tela foi fundamental para testar meus conhecimentos e habilidades em desenvolvimento web. A experiência me permitiu compreender melhor a dinâmica de autenticação e segurança, conceitos que são cruciais no desenvolvimento de aplicações modernas.',
    conteudo: fullPage('cadastro-login/logon.webp'),
    imagemCapaUrl: '/uploads/cadastro-login/logon.webp',
    imagemThumbnailUrl: '/uploads/cadastro-login/logon.webp',
    linkProjeto: 'https://brandsdeveloper.github.io/Tela_login/',
    destaque: false,
  },
  {
    id: '7',
    slug: 'dash-perfil',
    titulo: 'Dashboard de Perfil',
    categorias: ['html-css'],
    tipoServico: 'Front-End',
    tecnologiaPrincipal: 'html5-css3',
    ano: '2022',
    descricaoCurta: '',
    descricao:
      'Assim como o Cadastro e Login, a tela do Dashboard de Perfil foi um desafio extraído de um curso gratuito da Rocketseat. Este projeto me proporcionou a oportunidade de explorar a criação de interfaces dinâmicas e interativas, desenvolvendo uma compreensão mais profunda sobre a importância da usabilidade e da experiência do usuário em aplicações web.',
    conteudo: fullPage('dash-perfil/full-page-rocketseat.png'),
    imagemCapaUrl: '/uploads/dash-perfil/rocketseat.webp',
    imagemThumbnailUrl: '/uploads/dash-perfil/rocketseat.webp',
    linkProjeto: 'https://brandsdeveloper.github.io/Rocketseat_Portfolio/',
    destaque: false,
  },
  {
    id: '8',
    slug: 'torres',
    titulo: 'Torres Promotora',
    categorias: ['wordpress'],
    tipoServico: 'Front-End',
    tecnologiaPrincipal: 'wordpress',
    ano: '2021',
    descricaoCurta: '',
    descricao:
      'O projeto Torres Promotora foi um marco no início da minha carreira. Após uma conversa franca com o proprietário da empresa, consegui fechar um acordo que me permitiu explorar novas tecnologias. Esse projeto foi fundamental para expandir meu conhecimento, pois enfrentei desafios que me ajudaram a adquirir habilidades práticas. O resultado não só fortaleceu meu portfólio, mas também me abriu portas no mundo profissional.',
    conteudo: fullPage('torres/full-page-torrespromotora.png'),
    imagemCapaUrl: '/uploads/torres/Torres.webp',
    imagemThumbnailUrl: '/uploads/torres/Torres.webp',
    linkProjeto: 'https://torrespromotora.com.br/',
    destaque: false,
  },
  {
    id: '9',
    slug: 'lider-consig',
    titulo: 'Líder Consig',
    categorias: ['bootstrap'],
    tipoServico: 'Front-End',
    tecnologiaPrincipal: 'bootstrap',
    ano: '2021',
    descricaoCurta: '',
    descricao:
      'Trabalhando na Líder Consig, tive a oportunidade de aliar teoria à prática. Durante um projeto acadêmico, decidi me oferecer para desenvolver o site da empresa. Embora eu estivesse em um estágio inicial de aprendizado, essa experiência foi enriquecedora, permitindo-me dominar várias habilidades que hoje considero fundamentais. O meu chefe ficou tão satisfeito com o resultado que o site permanece no ar, refletindo a qualidade do trabalho que conseguimos entregar.',
    conteudo: fullPage('lider-consig/full-page-lider.png'),
    imagemCapaUrl: '/uploads/lider-consig/bootstrap.webp',
    imagemThumbnailUrl: '/uploads/lider-consig/bootstrap.webp',
    linkProjeto: 'https://liderfinanceira.com/',
    destaque: false,
  },
  {
    id: '10',
    slug: 'portfolio',
    titulo: 'Portfólio',
    categorias: ['html-css'],
    tipoServico: 'Front-End',
    tecnologiaPrincipal: 'html5-css3',
    ano: '2020',
    descricaoCurta: '',
    descricao:
      'Meu portfólio foi o primeiro projeto que criei em HTML, representando um marco importante na minha jornada de aprendizado. Com o intuito de aplicar tudo que absorvi em cursos e na faculdade, esse projeto não só consolidou minhas habilidades, mas também se tornou uma vitrine do meu crescimento como desenvolvedor. Cada seção do portfólio reflete uma parte da minha evolução, evidenciando meu compromisso com a qualidade.',
    conteudo: fullPage('portfolio/full-page-primary-project.png'),
    imagemCapaUrl: '/uploads/portfolio/lider.webp',
    imagemThumbnailUrl: '/uploads/portfolio/lider.webp',
    linkProjeto: 'https://brandsdeveloper.github.io/portifolio',
    destaque: false,
  },
];
