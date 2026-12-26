export interface Project {
  id: string;
  slug: string;
  titulo: string;
  categorias: string[]; // e.g. ['wordpress', 'php']
  tipoServico: string;
  tecnologiaPrincipal: string;
  ano: string;
  descricaoCurta: string;
  descricao: string;
  conteudo: string;
  imagemCapaUrl: string;
  imagemThumbnailUrl: string;
  linkProjeto: string;
  destaque: boolean;
}
