export interface MiningCompany {
  id: number
  name: string
  ticker?: string
  region: string
  state: string
  porte: 'Grande' | 'Medio' | 'Pequeno'
  minerals: string[]
  marketCap?: string
  relevance: number // 0-100
  employees?: number
  founded?: number
  headquarters?: string
  monitored?: boolean
  assets: CompanyAsset[]
  news: CompanyNews[]
  acquisitions: CompanyAcquisition[]
}

export interface CompanyAsset {
  name: string
  type: 'Mina' | 'Planta' | 'Projeto' | 'Exploração'
  state: string
  status: 'Operacional' | 'Em desenvolvimento' | 'Paralisada' | 'Exploração'
  mineral: string
}

export interface CompanyNews {
  date: string
  title: string
  source: string
  sentiment: 'positive' | 'neutral' | 'negative'
}

export interface CompanyAcquisition {
  date: string
  target: string
  value?: string
  type: 'Aquisição' | 'Fusão' | 'Joint Venture' | 'Desinvestimento'
}

export const REGIONS = [
  'Norte',
  'Nordeste',
  'Centro-Oeste',
  'Sudeste',
  'Sul',
] as const

export const PORTES = ['Grande', 'Medio', 'Pequeno'] as const

export const MINERALS_FILTER = ['Au', 'Fe', 'Cu', 'Li', 'Ni', 'Mn', 'Nb'] as const

export const MOCK_COMPANIES: MiningCompany[] = [
  {
    id: 1,
    name: 'Vale S.A.',
    ticker: 'VALE3',
    region: 'Sudeste',
    state: 'MG',
    porte: 'Grande',
    minerals: ['Fe', 'Ni', 'Cu', 'Mn'],
    marketCap: 'R$ 285 bi',
    relevance: 98,
    employees: 67000,
    founded: 1942,
    headquarters: 'Rio de Janeiro, RJ',
    assets: [
      { name: 'Carajás S11D', type: 'Mina', state: 'PA', status: 'Operacional', mineral: 'Fe' },
      { name: 'Salobo', type: 'Mina', state: 'PA', status: 'Operacional', mineral: 'Cu' },
      { name: 'Onça Puma', type: 'Mina', state: 'PA', status: 'Operacional', mineral: 'Ni' },
      { name: 'Itabira', type: 'Mina', state: 'MG', status: 'Operacional', mineral: 'Fe' },
    ],
    news: [
      { date: '2026-03-22', title: 'Vale reporta produção recorde de minério de ferro no 1T26', source: 'InfoMoney', sentiment: 'positive' },
      { date: '2026-03-18', title: 'Novo contrato de fornecimento com siderúrgica chinesa', source: 'Bloomberg', sentiment: 'positive' },
      { date: '2026-03-10', title: 'IBAMA exige plano atualizado para barragem em MG', source: 'Folha', sentiment: 'negative' },
    ],
    acquisitions: [
      { date: '2025-11-15', target: 'Arc Minerals (ativos de cobre na Zâmbia)', value: 'US$ 420M', type: 'Aquisição' },
      { date: '2025-06-20', target: 'Prony Resources (níquel, Nova Caledônia)', type: 'Joint Venture' },
    ],
  },
  {
    id: 2,
    name: 'CSN Mineração',
    ticker: 'CMIN3',
    region: 'Sudeste',
    state: 'MG',
    porte: 'Grande',
    minerals: ['Fe'],
    marketCap: 'R$ 22 bi',
    relevance: 82,
    employees: 4200,
    founded: 2015,
    headquarters: 'Congonhas, MG',
    assets: [
      { name: 'Casa de Pedra', type: 'Mina', state: 'MG', status: 'Operacional', mineral: 'Fe' },
      { name: 'Engenho', type: 'Mina', state: 'MG', status: 'Operacional', mineral: 'Fe' },
      { name: 'Pires', type: 'Projeto', state: 'MG', status: 'Em desenvolvimento', mineral: 'Fe' },
    ],
    news: [
      { date: '2026-03-20', title: 'CSN Mineração anuncia expansão de capacidade para 2027', source: 'Valor', sentiment: 'positive' },
      { date: '2026-03-05', title: 'Preço do minério de ferro atinge máxima de 6 meses', source: 'Reuters', sentiment: 'positive' },
    ],
    acquisitions: [
      { date: '2025-09-10', target: 'Mina de ferro adjacente em Congonhas', value: 'R$ 850M', type: 'Aquisição' },
    ],
  },
  {
    id: 3,
    name: 'Aura Minerals',
    ticker: 'AURA33',
    region: 'Centro-Oeste',
    state: 'MT',
    porte: 'Medio',
    minerals: ['Au', 'Cu'],
    marketCap: 'R$ 5.2 bi',
    relevance: 71,
    employees: 3800,
    founded: 2004,
    headquarters: 'Road Town, BVI',
    assets: [
      { name: 'Apoena (EPP)', type: 'Mina', state: 'MT', status: 'Operacional', mineral: 'Au' },
      { name: 'Almas', type: 'Mina', state: 'TO', status: 'Operacional', mineral: 'Au' },
      { name: 'Borborema', type: 'Projeto', state: 'RN', status: 'Em desenvolvimento', mineral: 'Au' },
    ],
    news: [
      { date: '2026-03-21', title: 'Aura Minerals inicia produção comercial em Borborema', source: 'Mining.com', sentiment: 'positive' },
      { date: '2026-03-14', title: 'Ouro supera US$ 2.400/oz impulsionando ações de mineradoras', source: 'Bloomberg', sentiment: 'positive' },
    ],
    acquisitions: [
      { date: '2025-12-01', target: 'Big River Gold (projeto Borborema)', value: 'US$ 180M', type: 'Aquisição' },
    ],
  },
  {
    id: 4,
    name: 'Sigma Lithium',
    ticker: 'SGML',
    region: 'Nordeste',
    state: 'MG',
    porte: 'Medio',
    minerals: ['Li'],
    marketCap: 'R$ 8.1 bi',
    relevance: 88,
    employees: 1200,
    founded: 2012,
    headquarters: 'São Paulo, SP',
    assets: [
      { name: 'Grota do Cirilo', type: 'Mina', state: 'MG', status: 'Operacional', mineral: 'Li' },
      { name: 'Fase 2 - Expansão', type: 'Projeto', state: 'MG', status: 'Em desenvolvimento', mineral: 'Li' },
      { name: 'Genipapo', type: 'Exploração', state: 'MG', status: 'Exploração', mineral: 'Li' },
    ],
    news: [
      { date: '2026-03-23', title: 'Sigma Lithium negocia offtake com montadora europeia', source: 'Reuters', sentiment: 'positive' },
      { date: '2026-03-12', title: 'Demanda por lítio cresce 40% na América do Sul', source: 'S&P Global', sentiment: 'positive' },
      { date: '2026-03-01', title: 'Sigma enfrenta contestação ambiental em nova licença', source: 'Estado de Minas', sentiment: 'negative' },
    ],
    acquisitions: [
      { date: '2026-01-15', target: 'Direitos minerários no Vale do Jequitinhonha', value: 'R$ 120M', type: 'Aquisição' },
    ],
  },
  {
    id: 5,
    name: 'Brio Gold',
    region: 'Centro-Oeste',
    state: 'GO',
    porte: 'Pequeno',
    minerals: ['Au'],
    relevance: 65,
    employees: 800,
    founded: 2014,
    headquarters: 'Toronto, Canadá',
    assets: [
      { name: 'Fazenda Bom Sucesso', type: 'Mina', state: 'GO', status: 'Operacional', mineral: 'Au' },
      { name: 'RDM', type: 'Mina', state: 'MG', status: 'Paralisada', mineral: 'Au' },
    ],
    news: [
      { date: '2026-03-15', title: 'Brio Gold retoma operações na mina RDM', source: 'MiningWeekly', sentiment: 'positive' },
    ],
    acquisitions: [],
  },
  {
    id: 6,
    name: 'CBMM',
    region: 'Sudeste',
    state: 'MG',
    porte: 'Grande',
    minerals: ['Nb'],
    marketCap: 'R$ 42 bi',
    relevance: 92,
    employees: 2100,
    founded: 1955,
    headquarters: 'Araxá, MG',
    assets: [
      { name: 'Mina de Araxá', type: 'Mina', state: 'MG', status: 'Operacional', mineral: 'Nb' },
      { name: 'Planta de Beneficiamento Araxá', type: 'Planta', state: 'MG', status: 'Operacional', mineral: 'Nb' },
    ],
    news: [
      { date: '2026-03-19', title: 'CBMM fecha acordo com Tesla para fornecimento de nióbio', source: 'Exame', sentiment: 'positive' },
      { date: '2026-03-08', title: 'Nióbio brasileiro ganha destaque em conferência de baterias', source: 'Battery Tech', sentiment: 'positive' },
    ],
    acquisitions: [
      { date: '2025-10-22', target: 'Participação em startup de baterias de nióbio (EUA)', value: 'US$ 60M', type: 'Joint Venture' },
    ],
  },
  {
    id: 7,
    name: 'Mineração Taboca',
    region: 'Norte',
    state: 'AM',
    porte: 'Medio',
    minerals: ['Nb', 'Mn'],
    relevance: 58,
    employees: 950,
    founded: 1969,
    headquarters: 'Presidente Figueiredo, AM',
    assets: [
      { name: 'Pitinga', type: 'Mina', state: 'AM', status: 'Operacional', mineral: 'Nb' },
      { name: 'Planta Pitinga', type: 'Planta', state: 'AM', status: 'Operacional', mineral: 'Mn' },
    ],
    news: [
      { date: '2026-03-16', title: 'Taboca investe em nova planta de processamento', source: 'Amazônia Real', sentiment: 'neutral' },
    ],
    acquisitions: [],
  },
  {
    id: 8,
    name: 'Ero Copper',
    ticker: 'ERO',
    region: 'Nordeste',
    state: 'BA',
    porte: 'Medio',
    minerals: ['Cu', 'Au'],
    marketCap: 'R$ 11 bi',
    relevance: 76,
    employees: 2600,
    founded: 2016,
    headquarters: 'Vancouver, Canadá',
    assets: [
      { name: 'Caraíba (MCSA)', type: 'Mina', state: 'BA', status: 'Operacional', mineral: 'Cu' },
      { name: 'Tucumã', type: 'Projeto', state: 'PA', status: 'Em desenvolvimento', mineral: 'Cu' },
      { name: 'Xavantina', type: 'Mina', state: 'MT', status: 'Operacional', mineral: 'Au' },
    ],
    news: [
      { date: '2026-03-17', title: 'Ero Copper atinge 80% de construção do projeto Tucumã', source: 'Mining Journal', sentiment: 'positive' },
      { date: '2026-03-06', title: 'Preço do cobre atinge novo recorde em 2026', source: 'LME', sentiment: 'positive' },
    ],
    acquisitions: [
      { date: '2025-08-01', target: 'Projeto de cobre Tucumã (Pará)', value: 'US$ 250M', type: 'Aquisição' },
    ],
  },
  {
    id: 9,
    name: 'Jaguar Mining',
    ticker: 'JAG',
    region: 'Sudeste',
    state: 'MG',
    porte: 'Pequeno',
    minerals: ['Au'],
    marketCap: 'R$ 1.8 bi',
    relevance: 54,
    employees: 1400,
    founded: 2002,
    headquarters: 'Toronto, Canadá',
    assets: [
      { name: 'Turmalina', type: 'Mina', state: 'MG', status: 'Operacional', mineral: 'Au' },
      { name: 'Caeté (Pilar)', type: 'Mina', state: 'MG', status: 'Operacional', mineral: 'Au' },
    ],
    news: [
      { date: '2026-03-13', title: 'Jaguar Mining reporta aumento de reservas em Turmalina', source: 'Kitco', sentiment: 'positive' },
    ],
    acquisitions: [],
  },
  {
    id: 10,
    name: 'Nexa Resources',
    ticker: 'NEXA',
    region: 'Sudeste',
    state: 'MG',
    porte: 'Grande',
    minerals: ['Cu', 'Au', 'Mn'],
    marketCap: 'R$ 9.5 bi',
    relevance: 79,
    employees: 5400,
    founded: 1956,
    headquarters: 'Luxembourg',
    assets: [
      { name: 'Vazante', type: 'Mina', state: 'MG', status: 'Operacional', mineral: 'Cu' },
      { name: 'Morro Agudo', type: 'Mina', state: 'MG', status: 'Operacional', mineral: 'Cu' },
      { name: 'Aripuanã', type: 'Mina', state: 'MT', status: 'Operacional', mineral: 'Cu' },
    ],
    news: [
      { date: '2026-03-20', title: 'Nexa Resources expande operações em Aripuanã', source: 'Valor Econômico', sentiment: 'positive' },
      { date: '2026-03-09', title: 'Resultados do 4T25 superam expectativas do mercado', source: 'InfoMoney', sentiment: 'positive' },
    ],
    acquisitions: [
      { date: '2025-07-12', target: 'Expansão da mina de Aripuanã', value: 'US$ 300M', type: 'Aquisição' },
    ],
  },
  {
    id: 11,
    name: 'Serabi Gold',
    region: 'Norte',
    state: 'PA',
    porte: 'Pequeno',
    minerals: ['Au'],
    relevance: 45,
    employees: 420,
    founded: 2005,
    headquarters: 'Londres, UK',
    assets: [
      { name: 'Palito', type: 'Mina', state: 'PA', status: 'Operacional', mineral: 'Au' },
      { name: 'São Chico', type: 'Mina', state: 'PA', status: 'Operacional', mineral: 'Au' },
    ],
    news: [
      { date: '2026-03-11', title: 'Serabi Gold descobre nova zona de mineralização no Palito', source: 'Proactive Investors', sentiment: 'positive' },
    ],
    acquisitions: [],
  },
  {
    id: 12,
    name: 'AMG Brasil',
    region: 'Sudeste',
    state: 'MG',
    porte: 'Medio',
    minerals: ['Li', 'Nb'],
    marketCap: 'R$ 6.3 bi',
    relevance: 73,
    employees: 1800,
    founded: 2007,
    headquarters: 'Frankfurt, Alemanha',
    assets: [
      { name: 'Mibra', type: 'Mina', state: 'MG', status: 'Operacional', mineral: 'Li' },
      { name: 'Planta de processamento SP', type: 'Planta', state: 'SP', status: 'Operacional', mineral: 'Li' },
    ],
    news: [
      { date: '2026-03-18', title: 'AMG investirá EUR 200M em expansão de lítio no Brasil', source: 'Reuters', sentiment: 'positive' },
    ],
    acquisitions: [
      { date: '2025-11-30', target: 'Direitos de exploração de espodumênio em MG', value: 'EUR 45M', type: 'Aquisição' },
    ],
  },
]
