export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      agencias: {
        Row: {
          ativa: boolean
          cidade_id: string
          cnpj: string | null
          comissao_percentual: number
          created_at: string
          empresa_id: string
          id: string
          nome: string
          updated_at: string
        }
        Insert: {
          ativa?: boolean
          cidade_id: string
          cnpj?: string | null
          comissao_percentual?: number
          created_at?: string
          empresa_id: string
          id?: string
          nome: string
          updated_at?: string
        }
        Update: {
          ativa?: boolean
          cidade_id?: string
          cnpj?: string | null
          comissao_percentual?: number
          created_at?: string
          empresa_id?: string
          id?: string
          nome?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "agencias_cidade_id_fkey"
            columns: ["cidade_id"]
            isOneToOne: false
            referencedRelation: "cidades"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agencias_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresa_publica"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agencias_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      agencias_parceiras: {
        Row: {
          aprovado_em: string | null
          aprovado_por: string | null
          bloqueado_ate: string | null
          created_at: string
          documento: string | null
          email: string
          empresa_id: string
          id: string
          motivo_status: string | null
          nome: string
          responsavel: string
          senha_hash: string
          status: Database["public"]["Enums"]["status_agencia_parceira"]
          telefone: string
          tentativas_falhas: number
          ultimo_login: string | null
          updated_at: string
        }
        Insert: {
          aprovado_em?: string | null
          aprovado_por?: string | null
          bloqueado_ate?: string | null
          created_at?: string
          documento?: string | null
          email: string
          empresa_id: string
          id?: string
          motivo_status?: string | null
          nome: string
          responsavel: string
          senha_hash: string
          status?: Database["public"]["Enums"]["status_agencia_parceira"]
          telefone: string
          tentativas_falhas?: number
          ultimo_login?: string | null
          updated_at?: string
        }
        Update: {
          aprovado_em?: string | null
          aprovado_por?: string | null
          bloqueado_ate?: string | null
          created_at?: string
          documento?: string | null
          email?: string
          empresa_id?: string
          id?: string
          motivo_status?: string | null
          nome?: string
          responsavel?: string
          senha_hash?: string
          status?: Database["public"]["Enums"]["status_agencia_parceira"]
          telefone?: string
          tentativas_falhas?: number
          ultimo_login?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "agencias_parceiras_aprovado_por_fkey"
            columns: ["aprovado_por"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agencias_parceiras_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresa_publica"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agencias_parceiras_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      assentos: {
        Row: {
          ativo: boolean
          codigo: string
          coluna: number
          comodo_id: string | null
          created_at: string
          embarcacao_id: string
          fileira: number
          id: string
          tipo: Database["public"]["Enums"]["tipo_assento"]
          updated_at: string
        }
        Insert: {
          ativo?: boolean
          codigo: string
          coluna: number
          comodo_id?: string | null
          created_at?: string
          embarcacao_id: string
          fileira: number
          id?: string
          tipo?: Database["public"]["Enums"]["tipo_assento"]
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          codigo?: string
          coluna?: number
          comodo_id?: string | null
          created_at?: string
          embarcacao_id?: string
          fileira?: number
          id?: string
          tipo?: Database["public"]["Enums"]["tipo_assento"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "assentos_comodo_id_fkey"
            columns: ["comodo_id"]
            isOneToOne: false
            referencedRelation: "comodos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assentos_embarcacao_id_fkey"
            columns: ["embarcacao_id"]
            isOneToOne: false
            referencedRelation: "embarcacoes"
            referencedColumns: ["id"]
          },
        ]
      }
      bilhete_agencia_historico: {
        Row: {
          agencia_id: string | null
          bilhete_id: string
          created_at: string
          detalhe: Json | null
          evento: string
          id: string
          status_anterior:
            | Database["public"]["Enums"]["status_bilhete_agencia"]
            | null
          status_novo:
            | Database["public"]["Enums"]["status_bilhete_agencia"]
            | null
          usuario_id: string | null
        }
        Insert: {
          agencia_id?: string | null
          bilhete_id: string
          created_at?: string
          detalhe?: Json | null
          evento: string
          id?: string
          status_anterior?:
            | Database["public"]["Enums"]["status_bilhete_agencia"]
            | null
          status_novo?:
            | Database["public"]["Enums"]["status_bilhete_agencia"]
            | null
          usuario_id?: string | null
        }
        Update: {
          agencia_id?: string | null
          bilhete_id?: string
          created_at?: string
          detalhe?: Json | null
          evento?: string
          id?: string
          status_anterior?:
            | Database["public"]["Enums"]["status_bilhete_agencia"]
            | null
          status_novo?:
            | Database["public"]["Enums"]["status_bilhete_agencia"]
            | null
          usuario_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bilhete_agencia_historico_agencia_id_fkey"
            columns: ["agencia_id"]
            isOneToOne: false
            referencedRelation: "agencias_parceiras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bilhete_agencia_historico_bilhete_id_fkey"
            columns: ["bilhete_id"]
            isOneToOne: false
            referencedRelation: "bilhetes_agencia"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bilhete_agencia_historico_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
        ]
      }
      bilhetes_agencia: {
        Row: {
          agencia_id: string
          codigo_validacao: string
          created_at: string
          empresa_id: string
          id: string
          numero: string
          passageiro_id: string
          passagem_id: string
          pedido_id: string
          repasse_pago: boolean
          repasse_pago_em: string | null
          status: Database["public"]["Enums"]["status_bilhete_agencia"]
          taxa_embarque: number
          updated_at: string
          valor_cobrado: number
          valor_piso: number
          valor_repasse: number
          valor_tabela: number
        }
        Insert: {
          agencia_id: string
          codigo_validacao: string
          created_at?: string
          empresa_id: string
          id?: string
          numero: string
          passageiro_id: string
          passagem_id: string
          pedido_id: string
          repasse_pago?: boolean
          repasse_pago_em?: string | null
          status?: Database["public"]["Enums"]["status_bilhete_agencia"]
          taxa_embarque?: number
          updated_at?: string
          valor_cobrado: number
          valor_piso: number
          valor_repasse: number
          valor_tabela: number
        }
        Update: {
          agencia_id?: string
          codigo_validacao?: string
          created_at?: string
          empresa_id?: string
          id?: string
          numero?: string
          passageiro_id?: string
          passagem_id?: string
          pedido_id?: string
          repasse_pago?: boolean
          repasse_pago_em?: string | null
          status?: Database["public"]["Enums"]["status_bilhete_agencia"]
          taxa_embarque?: number
          updated_at?: string
          valor_cobrado?: number
          valor_piso?: number
          valor_repasse?: number
          valor_tabela?: number
        }
        Relationships: [
          {
            foreignKeyName: "bilhetes_agencia_agencia_id_fkey"
            columns: ["agencia_id"]
            isOneToOne: false
            referencedRelation: "agencias_parceiras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bilhetes_agencia_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresa_publica"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bilhetes_agencia_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bilhetes_agencia_passageiro_id_fkey"
            columns: ["passageiro_id"]
            isOneToOne: false
            referencedRelation: "passageiros"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bilhetes_agencia_passagem_id_fkey"
            columns: ["passagem_id"]
            isOneToOne: true
            referencedRelation: "passagens"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bilhetes_agencia_pedido_id_fkey"
            columns: ["pedido_id"]
            isOneToOne: false
            referencedRelation: "pedidos"
            referencedColumns: ["id"]
          },
        ]
      }
      caixa_movimentos: {
        Row: {
          caixa_id: string
          created_at: string
          id: string
          observacao: string
          tipo: string
          valor: number
        }
        Insert: {
          caixa_id: string
          created_at?: string
          id?: string
          observacao: string
          tipo: string
          valor: number
        }
        Update: {
          caixa_id?: string
          created_at?: string
          id?: string
          observacao?: string
          tipo?: string
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "caixa_movimentos_caixa_id_fkey"
            columns: ["caixa_id"]
            isOneToOne: false
            referencedRelation: "caixa_sessoes"
            referencedColumns: ["id"]
          },
        ]
      }
      caixa_sessoes: {
        Row: {
          aberto_em: string
          created_at: string
          fechado_em: string | null
          id: string
          observacao: string | null
          updated_at: string
          usuario_id: string
          valor_abertura: number
          valor_contado: number | null
          valor_fechamento: number | null
        }
        Insert: {
          aberto_em?: string
          created_at?: string
          fechado_em?: string | null
          id?: string
          observacao?: string | null
          updated_at?: string
          usuario_id: string
          valor_abertura: number
          valor_contado?: number | null
          valor_fechamento?: number | null
        }
        Update: {
          aberto_em?: string
          created_at?: string
          fechado_em?: string | null
          id?: string
          observacao?: string | null
          updated_at?: string
          usuario_id?: string
          valor_abertura?: number
          valor_contado?: number | null
          valor_fechamento?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "caixa_sessoes_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
        ]
      }
      cancelamentos: {
        Row: {
          created_at: string
          empresa_id: string
          id: string
          motivo: string
          multa: number
          passagem_ids: string[]
          pedido_id: string
          reembolso: number
          usuario_id: string | null
          valor_pago: number
        }
        Insert: {
          created_at?: string
          empresa_id: string
          id?: string
          motivo: string
          multa: number
          passagem_ids: string[]
          pedido_id: string
          reembolso: number
          usuario_id?: string | null
          valor_pago: number
        }
        Update: {
          created_at?: string
          empresa_id?: string
          id?: string
          motivo?: string
          multa?: number
          passagem_ids?: string[]
          pedido_id?: string
          reembolso?: number
          usuario_id?: string | null
          valor_pago?: number
        }
        Relationships: [
          {
            foreignKeyName: "cancelamentos_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresa_publica"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cancelamentos_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cancelamentos_pedido_id_fkey"
            columns: ["pedido_id"]
            isOneToOne: false
            referencedRelation: "pedidos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cancelamentos_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
        ]
      }
      caravanas: {
        Row: {
          ativa: boolean
          created_at: string
          empresa_id: string
          id: string
          nome: string
          observacao: string | null
          pagamento: string
          responsavel_documento: string | null
          responsavel_nome: string
          responsavel_telefone: string | null
          updated_at: string
        }
        Insert: {
          ativa?: boolean
          created_at?: string
          empresa_id?: string
          id?: string
          nome: string
          observacao?: string | null
          pagamento?: string
          responsavel_documento?: string | null
          responsavel_nome: string
          responsavel_telefone?: string | null
          updated_at?: string
        }
        Update: {
          ativa?: boolean
          created_at?: string
          empresa_id?: string
          id?: string
          nome?: string
          observacao?: string | null
          pagamento?: string
          responsavel_documento?: string | null
          responsavel_nome?: string
          responsavel_telefone?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "caravanas_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresa_publica"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "caravanas_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      cidades: {
        Row: {
          codigo_ibge: string | null
          created_at: string
          id: string
          nome: string
          sigla: string
          slug: string
          timezone: string
          uf: string
          updated_at: string
        }
        Insert: {
          codigo_ibge?: string | null
          created_at?: string
          id?: string
          nome: string
          sigla: string
          slug: string
          timezone?: string
          uf: string
          updated_at?: string
        }
        Update: {
          codigo_ibge?: string | null
          created_at?: string
          id?: string
          nome?: string
          sigla?: string
          slug?: string
          timezone?: string
          uf?: string
          updated_at?: string
        }
        Relationships: []
      }
      clientes: {
        Row: {
          cpf: string | null
          created_at: string
          email: string | null
          id: string
          nome: string
          telefone: string
          updated_at: string
        }
        Insert: {
          cpf?: string | null
          created_at?: string
          email?: string | null
          id?: string
          nome: string
          telefone: string
          updated_at?: string
        }
        Update: {
          cpf?: string | null
          created_at?: string
          email?: string | null
          id?: string
          nome?: string
          telefone?: string
          updated_at?: string
        }
        Relationships: []
      }
      comodos: {
        Row: {
          acrescimo: number
          ativo: boolean
          cor: string
          created_at: string
          descricao: string
          embarcacao_id: string
          empresa_id: string
          id: string
          nome: string
        }
        Insert: {
          acrescimo: number
          ativo?: boolean
          cor: string
          created_at?: string
          descricao: string
          embarcacao_id: string
          empresa_id: string
          id?: string
          nome: string
        }
        Update: {
          acrescimo?: number
          ativo?: boolean
          cor?: string
          created_at?: string
          descricao?: string
          embarcacao_id?: string
          empresa_id?: string
          id?: string
          nome?: string
        }
        Relationships: [
          {
            foreignKeyName: "comodos_embarcacao_id_fkey"
            columns: ["embarcacao_id"]
            isOneToOne: false
            referencedRelation: "embarcacoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comodos_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresa_publica"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comodos_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      configuracoes_bilhete: {
        Row: {
          antecedencia_embarque_min: number
          empresa_id: string
          largura_mm: number
          local_embarque: string
          mensagens: string[]
          mostrar_beneficios: boolean
          mostrar_logo: boolean
          mostrar_qr: boolean
          mostrar_valores: boolean
          titulo: string
        }
        Insert: {
          antecedencia_embarque_min?: number
          empresa_id: string
          largura_mm: number
          local_embarque: string
          mensagens?: string[]
          mostrar_beneficios?: boolean
          mostrar_logo?: boolean
          mostrar_qr?: boolean
          mostrar_valores?: boolean
          titulo: string
        }
        Update: {
          antecedencia_embarque_min?: number
          empresa_id?: string
          largura_mm?: number
          local_embarque?: string
          mensagens?: string[]
          mostrar_beneficios?: boolean
          mostrar_logo?: boolean
          mostrar_qr?: boolean
          mostrar_valores?: boolean
          titulo?: string
        }
        Relationships: [
          {
            foreignKeyName: "configuracoes_bilhete_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: true
            referencedRelation: "empresa_publica"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "configuracoes_bilhete_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: true
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      convenio_tarifas_trecho: {
        Row: {
          ativa: boolean
          convenio_id: string
          created_at: string
          destino_ordem: number
          empresa_id: string
          id: string
          linha_id: string
          origem_ordem: number
          updated_at: string
          valor: number
        }
        Insert: {
          ativa?: boolean
          convenio_id: string
          created_at?: string
          destino_ordem: number
          empresa_id: string
          id?: string
          linha_id: string
          origem_ordem: number
          updated_at?: string
          valor: number
        }
        Update: {
          ativa?: boolean
          convenio_id?: string
          created_at?: string
          destino_ordem?: number
          empresa_id?: string
          id?: string
          linha_id?: string
          origem_ordem?: number
          updated_at?: string
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "convenio_tarifas_trecho_convenio_id_fkey"
            columns: ["convenio_id"]
            isOneToOne: false
            referencedRelation: "convenios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "convenio_tarifas_trecho_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresa_publica"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "convenio_tarifas_trecho_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "convenio_tarifas_trecho_linha_id_fkey"
            columns: ["linha_id"]
            isOneToOne: false
            referencedRelation: "linhas"
            referencedColumns: ["id"]
          },
        ]
      }
      convenios: {
        Row: {
          ativo: boolean
          cnpj: string | null
          contato: string | null
          created_at: string
          desconto_percentual: number
          disponivel_agencias: boolean
          empresa_id: string
          faturado: boolean
          id: string
          nome: string
        }
        Insert: {
          ativo?: boolean
          cnpj?: string | null
          contato?: string | null
          created_at?: string
          desconto_percentual: number
          disponivel_agencias?: boolean
          empresa_id: string
          faturado?: boolean
          id?: string
          nome: string
        }
        Update: {
          ativo?: boolean
          cnpj?: string | null
          contato?: string | null
          created_at?: string
          desconto_percentual?: number
          disponivel_agencias?: boolean
          empresa_id?: string
          faturado?: boolean
          id?: string
          nome?: string
        }
        Relationships: [
          {
            foreignKeyName: "convenios_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresa_publica"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "convenios_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      descontos_historico: {
        Row: {
          alterado_em: string
          alterado_por: string | null
          empresa_id: string | null
          id: string
          percentual_anterior: number | null
          percentual_novo: number
          tipo: Database["public"]["Enums"]["tipo_passageiro"]
        }
        Insert: {
          alterado_em?: string
          alterado_por?: string | null
          empresa_id?: string | null
          id?: string
          percentual_anterior?: number | null
          percentual_novo: number
          tipo: Database["public"]["Enums"]["tipo_passageiro"]
        }
        Update: {
          alterado_em?: string
          alterado_por?: string | null
          empresa_id?: string | null
          id?: string
          percentual_anterior?: number | null
          percentual_novo?: number
          tipo?: Database["public"]["Enums"]["tipo_passageiro"]
        }
        Relationships: [
          {
            foreignKeyName: "descontos_historico_alterado_por_fkey"
            columns: ["alterado_por"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "descontos_historico_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresa_publica"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "descontos_historico_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      descontos_tipo_passageiro: {
        Row: {
          created_at: string
          empresa_id: string
          isento_taxa: boolean
          percentual: number
          tipo: Database["public"]["Enums"]["tipo_passageiro"]
          updated_at: string
        }
        Insert: {
          created_at?: string
          empresa_id: string
          isento_taxa?: boolean
          percentual: number
          tipo: Database["public"]["Enums"]["tipo_passageiro"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          empresa_id?: string
          isento_taxa?: boolean
          percentual?: number
          tipo?: Database["public"]["Enums"]["tipo_passageiro"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "descontos_tipo_passageiro_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresa_publica"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "descontos_tipo_passageiro_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      despesas: {
        Row: {
          categoria: string
          created_at: string
          criado_por: string | null
          data: string
          descricao: string
          empresa_id: string
          fornecedor: string | null
          id: string
          updated_at: string
          valor: number
          viagem_id: string | null
        }
        Insert: {
          categoria?: string
          created_at?: string
          criado_por?: string | null
          data?: string
          descricao: string
          empresa_id?: string
          fornecedor?: string | null
          id?: string
          updated_at?: string
          valor: number
          viagem_id?: string | null
        }
        Update: {
          categoria?: string
          created_at?: string
          criado_por?: string | null
          data?: string
          descricao?: string
          empresa_id?: string
          fornecedor?: string | null
          id?: string
          updated_at?: string
          valor?: number
          viagem_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "despesas_criado_por_fkey"
            columns: ["criado_por"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "despesas_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresa_publica"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "despesas_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "despesas_viagem_id_fkey"
            columns: ["viagem_id"]
            isOneToOne: false
            referencedRelation: "viagens"
            referencedColumns: ["id"]
          },
        ]
      }
      embarcacoes: {
        Row: {
          ano: number | null
          assento_livre: boolean
          capacidade_carga_kg: number | null
          capacidade_passageiros: number
          colunas_mapa: number
          comprimento_m: number | null
          created_at: string
          descricao: string | null
          empresa_id: string
          foto_url: string | null
          id: string
          inscricao_capitania: string | null
          nome: string
          observacao: string | null
          status: Database["public"]["Enums"]["status_embarcacao"]
          tipo: string
          updated_at: string
        }
        Insert: {
          ano?: number | null
          assento_livre?: boolean
          capacidade_carga_kg?: number | null
          capacidade_passageiros: number
          colunas_mapa: number
          comprimento_m?: number | null
          created_at?: string
          descricao?: string | null
          empresa_id: string
          foto_url?: string | null
          id?: string
          inscricao_capitania?: string | null
          nome: string
          observacao?: string | null
          status?: Database["public"]["Enums"]["status_embarcacao"]
          tipo?: string
          updated_at?: string
        }
        Update: {
          ano?: number | null
          assento_livre?: boolean
          capacidade_carga_kg?: number | null
          capacidade_passageiros?: number
          colunas_mapa?: number
          comprimento_m?: number | null
          created_at?: string
          descricao?: string | null
          empresa_id?: string
          foto_url?: string | null
          id?: string
          inscricao_capitania?: string | null
          nome?: string
          observacao?: string | null
          status?: Database["public"]["Enums"]["status_embarcacao"]
          tipo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "embarcacoes_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresa_publica"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "embarcacoes_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      empresas: {
        Row: {
          ativa: boolean
          beneficios: string[] | null
          cnpj: string | null
          created_at: string
          email: string
          endereco: string | null
          horas_cancelamento_sem_multa: number
          horas_confirmacao_pix: number
          id: string
          inscricao_estadual: string | null
          logo_url: string | null
          minutos_reserva_site: number
          multa_cancelamento_pct: number
          nome_fantasia: string
          pix_chave: string | null
          pix_cidade: string | null
          pix_nome: string | null
          pix_tipo: string | null
          razao_social: string
          setores: string[]
          site_publico: boolean
          taxa_sistema_pct: number
          telefone: string
          tipo_servico: string | null
          updated_at: string
          whatsapp: string | null
          whatsapps: Json | null
        }
        Insert: {
          ativa?: boolean
          beneficios?: string[] | null
          cnpj?: string | null
          created_at?: string
          email: string
          endereco?: string | null
          horas_cancelamento_sem_multa?: number
          horas_confirmacao_pix?: number
          id?: string
          inscricao_estadual?: string | null
          logo_url?: string | null
          minutos_reserva_site?: number
          multa_cancelamento_pct?: number
          nome_fantasia: string
          pix_chave?: string | null
          pix_cidade?: string | null
          pix_nome?: string | null
          pix_tipo?: string | null
          razao_social: string
          setores?: string[]
          site_publico?: boolean
          taxa_sistema_pct?: number
          telefone: string
          tipo_servico?: string | null
          updated_at?: string
          whatsapp?: string | null
          whatsapps?: Json | null
        }
        Update: {
          ativa?: boolean
          beneficios?: string[] | null
          cnpj?: string | null
          created_at?: string
          email?: string
          endereco?: string | null
          horas_cancelamento_sem_multa?: number
          horas_confirmacao_pix?: number
          id?: string
          inscricao_estadual?: string | null
          logo_url?: string | null
          minutos_reserva_site?: number
          multa_cancelamento_pct?: number
          nome_fantasia?: string
          pix_chave?: string | null
          pix_cidade?: string | null
          pix_nome?: string | null
          pix_tipo?: string | null
          razao_social?: string
          setores?: string[]
          site_publico?: boolean
          taxa_sistema_pct?: number
          telefone?: string
          tipo_servico?: string | null
          updated_at?: string
          whatsapp?: string | null
          whatsapps?: Json | null
        }
        Relationships: []
      }
      encomenda_eventos: {
        Row: {
          created_at: string
          descricao: string | null
          encomenda_id: string
          id: string
          status: Database["public"]["Enums"]["status_encomenda"]
          usuario_id: string | null
        }
        Insert: {
          created_at?: string
          descricao?: string | null
          encomenda_id: string
          id?: string
          status: Database["public"]["Enums"]["status_encomenda"]
          usuario_id?: string | null
        }
        Update: {
          created_at?: string
          descricao?: string | null
          encomenda_id?: string
          id?: string
          status?: Database["public"]["Enums"]["status_encomenda"]
          usuario_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "encomenda_eventos_encomenda_id_fkey"
            columns: ["encomenda_id"]
            isOneToOne: false
            referencedRelation: "encomendas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "encomenda_eventos_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
        ]
      }
      encomendas: {
        Row: {
          codigo: string
          created_at: string
          descricao: string
          destinatario_doc: string | null
          destinatario_nome: string
          destinatario_tel: string
          destino_cidade_id: string
          empresa_id: string
          entregue_a: string | null
          frete: number
          frete_pago: boolean
          id: string
          origem_cidade_id: string
          pagador: Database["public"]["Enums"]["pagador_frete"]
          peso_kg: number
          remetente_doc: string
          remetente_nome: string
          remetente_tel: string
          status: Database["public"]["Enums"]["status_encomenda"]
          updated_at: string
          valor_declarado: number | null
          viagem_id: string | null
          volumes: number
        }
        Insert: {
          codigo?: string
          created_at?: string
          descricao: string
          destinatario_doc?: string | null
          destinatario_nome: string
          destinatario_tel: string
          destino_cidade_id: string
          empresa_id: string
          entregue_a?: string | null
          frete: number
          frete_pago?: boolean
          id?: string
          origem_cidade_id: string
          pagador?: Database["public"]["Enums"]["pagador_frete"]
          peso_kg: number
          remetente_doc: string
          remetente_nome: string
          remetente_tel: string
          status?: Database["public"]["Enums"]["status_encomenda"]
          updated_at?: string
          valor_declarado?: number | null
          viagem_id?: string | null
          volumes?: number
        }
        Update: {
          codigo?: string
          created_at?: string
          descricao?: string
          destinatario_doc?: string | null
          destinatario_nome?: string
          destinatario_tel?: string
          destino_cidade_id?: string
          empresa_id?: string
          entregue_a?: string | null
          frete?: number
          frete_pago?: boolean
          id?: string
          origem_cidade_id?: string
          pagador?: Database["public"]["Enums"]["pagador_frete"]
          peso_kg?: number
          remetente_doc?: string
          remetente_nome?: string
          remetente_tel?: string
          status?: Database["public"]["Enums"]["status_encomenda"]
          updated_at?: string
          valor_declarado?: number | null
          viagem_id?: string | null
          volumes?: number
        }
        Relationships: [
          {
            foreignKeyName: "encomendas_destino_cidade_id_fkey"
            columns: ["destino_cidade_id"]
            isOneToOne: false
            referencedRelation: "cidades"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "encomendas_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresa_publica"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "encomendas_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "encomendas_origem_cidade_id_fkey"
            columns: ["origem_cidade_id"]
            isOneToOne: false
            referencedRelation: "cidades"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "encomendas_viagem_id_fkey"
            columns: ["viagem_id"]
            isOneToOne: false
            referencedRelation: "viagens"
            referencedColumns: ["id"]
          },
        ]
      }
      festivais: {
        Row: {
          acrescimo_percentual: number
          chamada: string
          cidade_id: string
          cor: string
          created_at: string
          descricao: string
          empresa_id: string
          fim: string
          id: string
          inicio: string
          nome: string
          publicado: boolean
          slug: string
        }
        Insert: {
          acrescimo_percentual?: number
          chamada: string
          cidade_id: string
          cor: string
          created_at?: string
          descricao: string
          empresa_id: string
          fim: string
          id?: string
          inicio: string
          nome: string
          publicado?: boolean
          slug: string
        }
        Update: {
          acrescimo_percentual?: number
          chamada?: string
          cidade_id?: string
          cor?: string
          created_at?: string
          descricao?: string
          empresa_id?: string
          fim?: string
          id?: string
          inicio?: string
          nome?: string
          publicado?: boolean
          slug?: string
        }
        Relationships: [
          {
            foreignKeyName: "festivais_cidade_id_fkey"
            columns: ["cidade_id"]
            isOneToOne: false
            referencedRelation: "cidades"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "festivais_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresa_publica"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "festivais_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      festival_fotos: {
        Row: {
          caminho: string
          created_at: string
          festival_id: string
          id: string
          ordem: number
        }
        Insert: {
          caminho: string
          created_at?: string
          festival_id: string
          id?: string
          ordem?: number
        }
        Update: {
          caminho?: string
          created_at?: string
          festival_id?: string
          id?: string
          ordem?: number
        }
        Relationships: [
          {
            foreignKeyName: "festival_fotos_festival_id_fkey"
            columns: ["festival_id"]
            isOneToOne: false
            referencedRelation: "festivais"
            referencedColumns: ["id"]
          },
        ]
      }
      festival_viagens: {
        Row: {
          festival_id: string
          viagem_id: string
        }
        Insert: {
          festival_id: string
          viagem_id: string
        }
        Update: {
          festival_id?: string
          viagem_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "festival_viagens_festival_id_fkey"
            columns: ["festival_id"]
            isOneToOne: false
            referencedRelation: "festivais"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "festival_viagens_viagem_id_fkey"
            columns: ["viagem_id"]
            isOneToOne: true
            referencedRelation: "viagens"
            referencedColumns: ["id"]
          },
        ]
      }
      horarios_linha: {
        Row: {
          ativo: boolean
          created_at: string
          dia_semana: number
          embarcacao_id: string
          hora_saida: string
          id: string
          linha_id: string
          updated_at: string
          vigencia_fim: string | null
          vigencia_inicio: string | null
        }
        Insert: {
          ativo?: boolean
          created_at?: string
          dia_semana: number
          embarcacao_id: string
          hora_saida: string
          id?: string
          linha_id: string
          updated_at?: string
          vigencia_fim?: string | null
          vigencia_inicio?: string | null
        }
        Update: {
          ativo?: boolean
          created_at?: string
          dia_semana?: number
          embarcacao_id?: string
          hora_saida?: string
          id?: string
          linha_id?: string
          updated_at?: string
          vigencia_fim?: string | null
          vigencia_inicio?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "horarios_linha_embarcacao_id_fkey"
            columns: ["embarcacao_id"]
            isOneToOne: false
            referencedRelation: "embarcacoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "horarios_linha_linha_id_fkey"
            columns: ["linha_id"]
            isOneToOne: false
            referencedRelation: "linhas"
            referencedColumns: ["id"]
          },
        ]
      }
      limites_requisicao: {
        Row: {
          chave: string
          contagem: number
          janela: string
        }
        Insert: {
          chave: string
          contagem?: number
          janela: string
        }
        Update: {
          chave?: string
          contagem?: number
          janela?: string
        }
        Relationships: []
      }
      linhas: {
        Row: {
          ativa: boolean
          created_at: string
          empresa_id: string
          id: string
          nome: string
          updated_at: string
        }
        Insert: {
          ativa?: boolean
          created_at?: string
          empresa_id: string
          id?: string
          nome: string
          updated_at?: string
        }
        Update: {
          ativa?: boolean
          created_at?: string
          empresa_id?: string
          id?: string
          nome?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "linhas_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresa_publica"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "linhas_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      pacotes: {
        Row: {
          ativo: boolean
          created_at: string
          descricao: string
          empresa_id: string
          id: string
          nome: string
          trechos: number
          updated_at: string
          valor: number
        }
        Insert: {
          ativo?: boolean
          created_at?: string
          descricao?: string
          empresa_id?: string
          id?: string
          nome: string
          trechos?: number
          updated_at?: string
          valor: number
        }
        Update: {
          ativo?: boolean
          created_at?: string
          descricao?: string
          empresa_id?: string
          id?: string
          nome?: string
          trechos?: number
          updated_at?: string
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "pacotes_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresa_publica"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pacotes_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      pagamentos: {
        Row: {
          caixa_id: string | null
          created_at: string
          empresa_id: string
          gateway: string | null
          gateway_id: string | null
          id: string
          metodo: Database["public"]["Enums"]["metodo_pagamento"]
          pago_em: string | null
          parcelas: number
          pedido_id: string
          pix_copia_cola: string | null
          status: Database["public"]["Enums"]["status_pagamento"]
          updated_at: string
          valor: number
        }
        Insert: {
          caixa_id?: string | null
          created_at?: string
          empresa_id: string
          gateway?: string | null
          gateway_id?: string | null
          id?: string
          metodo: Database["public"]["Enums"]["metodo_pagamento"]
          pago_em?: string | null
          parcelas?: number
          pedido_id: string
          pix_copia_cola?: string | null
          status?: Database["public"]["Enums"]["status_pagamento"]
          updated_at?: string
          valor: number
        }
        Update: {
          caixa_id?: string | null
          created_at?: string
          empresa_id?: string
          gateway?: string | null
          gateway_id?: string | null
          id?: string
          metodo?: Database["public"]["Enums"]["metodo_pagamento"]
          pago_em?: string | null
          parcelas?: number
          pedido_id?: string
          pix_copia_cola?: string | null
          status?: Database["public"]["Enums"]["status_pagamento"]
          updated_at?: string
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "pagamentos_caixa_id_fkey"
            columns: ["caixa_id"]
            isOneToOne: false
            referencedRelation: "caixa_sessoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pagamentos_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresa_publica"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pagamentos_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pagamentos_pedido_id_fkey"
            columns: ["pedido_id"]
            isOneToOne: false
            referencedRelation: "pedidos"
            referencedColumns: ["id"]
          },
        ]
      }
      paradas_linha: {
        Row: {
          created_at: string
          id: string
          linha_id: string
          minutos_desde_origem: number
          ordem: number
          porto_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          linha_id: string
          minutos_desde_origem: number
          ordem: number
          porto_id: string
        }
        Update: {
          created_at?: string
          id?: string
          linha_id?: string
          minutos_desde_origem?: number
          ordem?: number
          porto_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "paradas_linha_linha_id_fkey"
            columns: ["linha_id"]
            isOneToOne: false
            referencedRelation: "linhas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paradas_linha_porto_id_fkey"
            columns: ["porto_id"]
            isOneToOne: false
            referencedRelation: "portos"
            referencedColumns: ["id"]
          },
        ]
      }
      passageiros: {
        Row: {
          aceita_marketing: boolean
          created_at: string
          documento: string
          documento_original: string
          email: string | null
          empresa_id: string
          endereco: string | null
          id: string
          nascimento: string | null
          nome: string
          observacao: string | null
          telefone: string | null
          updated_at: string
        }
        Insert: {
          aceita_marketing?: boolean
          created_at?: string
          documento: string
          documento_original: string
          email?: string | null
          empresa_id?: string
          endereco?: string | null
          id?: string
          nascimento?: string | null
          nome: string
          observacao?: string | null
          telefone?: string | null
          updated_at?: string
        }
        Update: {
          aceita_marketing?: boolean
          created_at?: string
          documento?: string
          documento_original?: string
          email?: string | null
          empresa_id?: string
          endereco?: string | null
          id?: string
          nascimento?: string | null
          nome?: string
          observacao?: string | null
          telefone?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "passageiros_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresa_publica"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "passageiros_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      passagens: {
        Row: {
          acrescimo: number
          assento_id: string | null
          bpe_chave: string | null
          bpe_protocolo: string | null
          convenio_id: string | null
          created_at: string
          destino_ordem: number
          documento: string
          embarcado_em: string | null
          empresa_id: string
          id: string
          impressoes: number
          nascimento: string | null
          nome: string
          origem_ordem: number
          passageiro_id: string | null
          pedido_id: string
          qr_token: string
          status: Database["public"]["Enums"]["status_passagem"]
          taxa_embarque: number
          telefone: string | null
          tipo: Database["public"]["Enums"]["tipo_passageiro"]
          trecho: unknown
          updated_at: string
          validado_por_id: string | null
          valor: number
          viagem_id: string
        }
        Insert: {
          acrescimo?: number
          assento_id?: string | null
          bpe_chave?: string | null
          bpe_protocolo?: string | null
          convenio_id?: string | null
          created_at?: string
          destino_ordem: number
          documento: string
          embarcado_em?: string | null
          empresa_id: string
          id?: string
          impressoes?: number
          nascimento?: string | null
          nome: string
          origem_ordem: number
          passageiro_id?: string | null
          pedido_id: string
          qr_token: string
          status?: Database["public"]["Enums"]["status_passagem"]
          taxa_embarque?: number
          telefone?: string | null
          tipo?: Database["public"]["Enums"]["tipo_passageiro"]
          trecho?: unknown
          updated_at?: string
          validado_por_id?: string | null
          valor: number
          viagem_id: string
        }
        Update: {
          acrescimo?: number
          assento_id?: string | null
          bpe_chave?: string | null
          bpe_protocolo?: string | null
          convenio_id?: string | null
          created_at?: string
          destino_ordem?: number
          documento?: string
          embarcado_em?: string | null
          empresa_id?: string
          id?: string
          impressoes?: number
          nascimento?: string | null
          nome?: string
          origem_ordem?: number
          passageiro_id?: string | null
          pedido_id?: string
          qr_token?: string
          status?: Database["public"]["Enums"]["status_passagem"]
          taxa_embarque?: number
          telefone?: string | null
          tipo?: Database["public"]["Enums"]["tipo_passageiro"]
          trecho?: unknown
          updated_at?: string
          validado_por_id?: string | null
          valor?: number
          viagem_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "passagens_assento_id_fkey"
            columns: ["assento_id"]
            isOneToOne: false
            referencedRelation: "assentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "passagens_convenio_id_fkey"
            columns: ["convenio_id"]
            isOneToOne: false
            referencedRelation: "convenios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "passagens_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresa_publica"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "passagens_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "passagens_passageiro_id_fkey"
            columns: ["passageiro_id"]
            isOneToOne: false
            referencedRelation: "passageiros"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "passagens_pedido_id_fkey"
            columns: ["pedido_id"]
            isOneToOne: false
            referencedRelation: "pedidos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "passagens_validado_por_id_fkey"
            columns: ["validado_por_id"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "passagens_viagem_id_fkey"
            columns: ["viagem_id"]
            isOneToOne: false
            referencedRelation: "viagens"
            referencedColumns: ["id"]
          },
        ]
      }
      pedidos: {
        Row: {
          agencia_id: string | null
          canal: Database["public"]["Enums"]["canal_venda"]
          caravana_id: string | null
          cliente_id: string | null
          codigo: string
          comissao_agencia: number
          comprador_documento: string | null
          comprador_email: string | null
          comprador_nome: string
          comprador_telefone: string
          created_at: string
          desconto: number
          empresa_id: string
          expira_em: string | null
          id: string
          numero: string
          pacote_id: string | null
          pacote_nome: string | null
          pagamento_informado_em: string | null
          status: Database["public"]["Enums"]["status_pedido"]
          subtotal: number
          taxas: number
          total: number
          updated_at: string
          vendedor_id: string | null
        }
        Insert: {
          agencia_id?: string | null
          canal: Database["public"]["Enums"]["canal_venda"]
          caravana_id?: string | null
          cliente_id?: string | null
          codigo: string
          comissao_agencia?: number
          comprador_documento?: string | null
          comprador_email?: string | null
          comprador_nome: string
          comprador_telefone: string
          created_at?: string
          desconto?: number
          empresa_id: string
          expira_em?: string | null
          id?: string
          numero: string
          pacote_id?: string | null
          pacote_nome?: string | null
          pagamento_informado_em?: string | null
          status?: Database["public"]["Enums"]["status_pedido"]
          subtotal: number
          taxas?: number
          total: number
          updated_at?: string
          vendedor_id?: string | null
        }
        Update: {
          agencia_id?: string | null
          canal?: Database["public"]["Enums"]["canal_venda"]
          caravana_id?: string | null
          cliente_id?: string | null
          codigo?: string
          comissao_agencia?: number
          comprador_documento?: string | null
          comprador_email?: string | null
          comprador_nome?: string
          comprador_telefone?: string
          created_at?: string
          desconto?: number
          empresa_id?: string
          expira_em?: string | null
          id?: string
          numero?: string
          pacote_id?: string | null
          pacote_nome?: string | null
          pagamento_informado_em?: string | null
          status?: Database["public"]["Enums"]["status_pedido"]
          subtotal?: number
          taxas?: number
          total?: number
          updated_at?: string
          vendedor_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pedidos_agencia_id_fkey"
            columns: ["agencia_id"]
            isOneToOne: false
            referencedRelation: "agencias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pedidos_caravana_id_fkey"
            columns: ["caravana_id"]
            isOneToOne: false
            referencedRelation: "caravanas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pedidos_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pedidos_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresa_publica"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pedidos_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pedidos_pacote_id_fkey"
            columns: ["pacote_id"]
            isOneToOne: false
            referencedRelation: "pacotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pedidos_vendedor_id_fkey"
            columns: ["vendedor_id"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
        ]
      }
      perfis: {
        Row: {
          agencia_id: string | null
          ativo: boolean
          convite_enviado_em: string | null
          created_at: string
          dono_plataforma: boolean
          empresa_id: string
          id: string
          nome: string
          onboarding_concluido: boolean
          onboarding_passo: number
          papel: Database["public"]["Enums"]["papel_usuario"]
          telefone: string | null
          ultimo_acesso: string | null
          updated_at: string
        }
        Insert: {
          agencia_id?: string | null
          ativo?: boolean
          convite_enviado_em?: string | null
          created_at?: string
          dono_plataforma?: boolean
          empresa_id: string
          id: string
          nome: string
          onboarding_concluido?: boolean
          onboarding_passo?: number
          papel: Database["public"]["Enums"]["papel_usuario"]
          telefone?: string | null
          ultimo_acesso?: string | null
          updated_at?: string
        }
        Update: {
          agencia_id?: string | null
          ativo?: boolean
          convite_enviado_em?: string | null
          created_at?: string
          dono_plataforma?: boolean
          empresa_id?: string
          id?: string
          nome?: string
          onboarding_concluido?: boolean
          onboarding_passo?: number
          papel?: Database["public"]["Enums"]["papel_usuario"]
          telefone?: string | null
          ultimo_acesso?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "perfis_agencia_id_fkey"
            columns: ["agencia_id"]
            isOneToOne: false
            referencedRelation: "agencias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "perfis_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresa_publica"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "perfis_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      perfis_linhas: {
        Row: {
          created_at: string
          linha_id: string
          perfil_id: string
        }
        Insert: {
          created_at?: string
          linha_id: string
          perfil_id: string
        }
        Update: {
          created_at?: string
          linha_id?: string
          perfil_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "perfis_linhas_linha_id_fkey"
            columns: ["linha_id"]
            isOneToOne: false
            referencedRelation: "linhas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "perfis_linhas_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
        ]
      }
      portos: {
        Row: {
          ativo: boolean
          cidade_id: string
          created_at: string
          empresa_id: string
          endereco: string | null
          id: string
          nome: string
          taxa_embarque: number
          updated_at: string
        }
        Insert: {
          ativo?: boolean
          cidade_id: string
          created_at?: string
          empresa_id?: string
          endereco?: string | null
          id?: string
          nome: string
          taxa_embarque?: number
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          cidade_id?: string
          created_at?: string
          empresa_id?: string
          endereco?: string | null
          id?: string
          nome?: string
          taxa_embarque?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "portos_cidade_id_fkey"
            columns: ["cidade_id"]
            isOneToOne: false
            referencedRelation: "cidades"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portos_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresa_publica"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portos_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      tarifas_trecho: {
        Row: {
          created_at: string
          destino_parada_id: string
          id: string
          linha_id: string
          origem_parada_id: string
          updated_at: string
          valor: number
          valor_encomenda_kg: number | null
        }
        Insert: {
          created_at?: string
          destino_parada_id: string
          id?: string
          linha_id: string
          origem_parada_id: string
          updated_at?: string
          valor: number
          valor_encomenda_kg?: number | null
        }
        Update: {
          created_at?: string
          destino_parada_id?: string
          id?: string
          linha_id?: string
          origem_parada_id?: string
          updated_at?: string
          valor?: number
          valor_encomenda_kg?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "tarifas_trecho_destino_parada_id_fkey"
            columns: ["destino_parada_id"]
            isOneToOne: false
            referencedRelation: "paradas_linha"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tarifas_trecho_linha_id_fkey"
            columns: ["linha_id"]
            isOneToOne: false
            referencedRelation: "linhas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tarifas_trecho_origem_parada_id_fkey"
            columns: ["origem_parada_id"]
            isOneToOne: false
            referencedRelation: "paradas_linha"
            referencedColumns: ["id"]
          },
        ]
      }
      taxas_embarque_trecho: {
        Row: {
          ativa: boolean
          destino_ordem: number
          empresa_id: string
          id: string
          linha_id: string
          origem_ordem: number
          updated_at: string
          valor: number
        }
        Insert: {
          ativa?: boolean
          destino_ordem: number
          empresa_id: string
          id?: string
          linha_id: string
          origem_ordem: number
          updated_at?: string
          valor: number
        }
        Update: {
          ativa?: boolean
          destino_ordem?: number
          empresa_id?: string
          id?: string
          linha_id?: string
          origem_ordem?: number
          updated_at?: string
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "taxas_embarque_trecho_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresa_publica"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "taxas_embarque_trecho_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "taxas_embarque_trecho_linha_id_fkey"
            columns: ["linha_id"]
            isOneToOne: false
            referencedRelation: "linhas"
            referencedColumns: ["id"]
          },
        ]
      }
      tripulantes: {
        Row: {
          ativo: boolean
          created_at: string
          documento: string
          embarcacao_id: string | null
          empresa_id: string
          funcao: Database["public"]["Enums"]["funcao_tripulante"]
          habilitacao: string
          id: string
          nome: string
          telefone: string
          validade_habilitacao: string | null
        }
        Insert: {
          ativo?: boolean
          created_at?: string
          documento: string
          embarcacao_id?: string | null
          empresa_id: string
          funcao: Database["public"]["Enums"]["funcao_tripulante"]
          habilitacao: string
          id?: string
          nome: string
          telefone: string
          validade_habilitacao?: string | null
        }
        Update: {
          ativo?: boolean
          created_at?: string
          documento?: string
          embarcacao_id?: string | null
          empresa_id?: string
          funcao?: Database["public"]["Enums"]["funcao_tripulante"]
          habilitacao?: string
          id?: string
          nome?: string
          telefone?: string
          validade_habilitacao?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tripulantes_embarcacao_id_fkey"
            columns: ["embarcacao_id"]
            isOneToOne: false
            referencedRelation: "embarcacoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tripulantes_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresa_publica"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tripulantes_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      viagem_pisos: {
        Row: {
          created_at: string
          piso_percentual: number
          tipo: Database["public"]["Enums"]["tipo_passageiro"]
          updated_at: string
          viagem_id: string
        }
        Insert: {
          created_at?: string
          piso_percentual: number
          tipo: Database["public"]["Enums"]["tipo_passageiro"]
          updated_at?: string
          viagem_id: string
        }
        Update: {
          created_at?: string
          piso_percentual?: number
          tipo?: Database["public"]["Enums"]["tipo_passageiro"]
          updated_at?: string
          viagem_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "viagem_pisos_viagem_id_fkey"
            columns: ["viagem_id"]
            isOneToOne: false
            referencedRelation: "viagens"
            referencedColumns: ["id"]
          },
        ]
      }
      viagem_tripulantes: {
        Row: {
          tripulante_id: string
          viagem_id: string
        }
        Insert: {
          tripulante_id: string
          viagem_id: string
        }
        Update: {
          tripulante_id?: string
          viagem_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "viagem_tripulantes_tripulante_id_fkey"
            columns: ["tripulante_id"]
            isOneToOne: false
            referencedRelation: "tripulantes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "viagem_tripulantes_viagem_id_fkey"
            columns: ["viagem_id"]
            isOneToOne: false
            referencedRelation: "viagens"
            referencedColumns: ["id"]
          },
        ]
      }
      viagens: {
        Row: {
          avulsa: boolean
          comandante: string | null
          created_at: string
          embarcacao_id: string
          empresa_id: string
          id: string
          ida_id: string | null
          linha_id: string
          motivo_cancelamento: string | null
          observacao: string | null
          partida: string
          status: Database["public"]["Enums"]["status_viagem"]
          updated_at: string
          vendas_abertas: boolean
        }
        Insert: {
          avulsa?: boolean
          comandante?: string | null
          created_at?: string
          embarcacao_id: string
          empresa_id: string
          id?: string
          ida_id?: string | null
          linha_id: string
          motivo_cancelamento?: string | null
          observacao?: string | null
          partida: string
          status?: Database["public"]["Enums"]["status_viagem"]
          updated_at?: string
          vendas_abertas?: boolean
        }
        Update: {
          avulsa?: boolean
          comandante?: string | null
          created_at?: string
          embarcacao_id?: string
          empresa_id?: string
          id?: string
          ida_id?: string | null
          linha_id?: string
          motivo_cancelamento?: string | null
          observacao?: string | null
          partida?: string
          status?: Database["public"]["Enums"]["status_viagem"]
          updated_at?: string
          vendas_abertas?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "viagens_embarcacao_id_fkey"
            columns: ["embarcacao_id"]
            isOneToOne: false
            referencedRelation: "embarcacoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "viagens_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresa_publica"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "viagens_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "viagens_ida_id_fkey"
            columns: ["ida_id"]
            isOneToOne: false
            referencedRelation: "viagens"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "viagens_linha_id_fkey"
            columns: ["linha_id"]
            isOneToOne: false
            referencedRelation: "linhas"
            referencedColumns: ["id"]
          },
        ]
      }
      viagens_extras: {
        Row: {
          cliente_contato: string | null
          cliente_nome: string | null
          created_at: string
          criado_por: string | null
          destino: string
          embarcacao_id: string
          empresa_id: string
          id: string
          motivo_cancelamento: string | null
          observacao: string | null
          origem: string
          passageiros: number | null
          saida_ida: string
          saida_volta: string | null
          status: Database["public"]["Enums"]["status_viagem"]
          tipo: Database["public"]["Enums"]["tipo_viagem_extra"]
          updated_at: string
          valor_recebido: number
          valor_total: number
        }
        Insert: {
          cliente_contato?: string | null
          cliente_nome?: string | null
          created_at?: string
          criado_por?: string | null
          destino: string
          embarcacao_id: string
          empresa_id: string
          id?: string
          motivo_cancelamento?: string | null
          observacao?: string | null
          origem: string
          passageiros?: number | null
          saida_ida: string
          saida_volta?: string | null
          status?: Database["public"]["Enums"]["status_viagem"]
          tipo: Database["public"]["Enums"]["tipo_viagem_extra"]
          updated_at?: string
          valor_recebido?: number
          valor_total?: number
        }
        Update: {
          cliente_contato?: string | null
          cliente_nome?: string | null
          created_at?: string
          criado_por?: string | null
          destino?: string
          embarcacao_id?: string
          empresa_id?: string
          id?: string
          motivo_cancelamento?: string | null
          observacao?: string | null
          origem?: string
          passageiros?: number | null
          saida_ida?: string
          saida_volta?: string | null
          status?: Database["public"]["Enums"]["status_viagem"]
          tipo?: Database["public"]["Enums"]["tipo_viagem_extra"]
          updated_at?: string
          valor_recebido?: number
          valor_total?: number
        }
        Relationships: [
          {
            foreignKeyName: "viagens_extras_criado_por_fkey"
            columns: ["criado_por"]
            isOneToOne: false
            referencedRelation: "perfis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "viagens_extras_embarcacao_id_fkey"
            columns: ["embarcacao_id"]
            isOneToOne: false
            referencedRelation: "embarcacoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "viagens_extras_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresa_publica"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "viagens_extras_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      empresa_publica: {
        Row: {
          beneficios: string[] | null
          cnpj: string | null
          email: string | null
          id: string | null
          logo_url: string | null
          minutos_reserva_site: number | null
          nome_fantasia: string | null
          razao_social: string | null
          telefone: string | null
          tipo_servico: string | null
          whatsapp: string | null
          whatsapps: Json | null
        }
        Insert: {
          beneficios?: string[] | null
          cnpj?: string | null
          email?: string | null
          id?: string | null
          logo_url?: string | null
          minutos_reserva_site?: number | null
          nome_fantasia?: string | null
          razao_social?: string | null
          telefone?: string | null
          tipo_servico?: string | null
          whatsapp?: string | null
          whatsapps?: Json | null
        }
        Update: {
          beneficios?: string[] | null
          cnpj?: string | null
          email?: string | null
          id?: string | null
          logo_url?: string | null
          minutos_reserva_site?: number | null
          nome_fantasia?: string | null
          razao_social?: string | null
          telefone?: string | null
          tipo_servico?: string | null
          whatsapp?: string | null
          whatsapps?: Json | null
        }
        Relationships: []
      }
    }
    Functions: {
      abrir_caixa: { Args: { p_valor_abertura: number }; Returns: Json }
      agencia_login_falha: { Args: { p_id: string }; Returns: undefined }
      agencia_login_ok: { Args: { p_id: string }; Returns: undefined }
      ajustar_viagem_evento: {
        Args: { p_partida: string; p_valor: number; p_viagem_id: string }
        Returns: undefined
      }
      alterar_status_viagem: {
        Args: {
          novo_status: Database["public"]["Enums"]["status_viagem"]
          viagem_id: string
        }
        Returns: Json
      }
      alternar_vendas_viagem: {
        Args: { abertas: boolean; viagem_id: string }
        Returns: Json
      }
      assentos_ocupados: {
        Args: { destino: number; origem: number; viagem_id: string }
        Returns: string[]
      }
      atualizar_onboarding: {
        Args: { p_concluido?: boolean; p_passo: number; p_telefone?: string }
        Returns: undefined
      }
      avancar_encomenda: {
        Args: { codigo: string; descricao?: string }
        Returns: Json
      }
      buscar_viagens: {
        Args: { destino_slug: string; dia?: string; origem_slug: string }
        Returns: Json
      }
      calendario_viagens: {
        Args: { destino_slug: string; mes: string; origem_slug: string }
        Returns: {
          chegada: string
          destino_ordem: number
          dia: string
          festival: string
          livres: number
          origem_ordem: number
          saida: string
          taxa: number
          valor: number
          viagem_id: string
        }[]
      }
      cancelar_bilhete_agencia: {
        Args: { p_agencia_id: string; p_bilhete_id: string; p_motivo?: string }
        Returns: Json
      }
      cancelar_pedido: {
        Args: { codigo: string; motivo?: string }
        Returns: Json
      }
      checar_limite: {
        Args: { p_chave: string; p_janela_seg: number; p_max: number }
        Returns: boolean
      }
      confirmar_pagamento: {
        Args: { p_codigo?: string; p_gateway_id?: string }
        Returns: Json
      }
      criar_encomenda: { Args: { payload: Json }; Returns: Json }
      criar_pedido_balcao: { Args: { payload: Json }; Returns: Json }
      criar_pedido_evento: { Args: { payload: Json }; Returns: Json }
      criar_pedido_site: { Args: { payload: Json }; Returns: Json }
      criar_viagens_evento: { Args: { payload: Json }; Returns: Json }
      fechar_caixa: {
        Args: { p_observacao?: string; p_valor_contado: number }
        Returns: Json
      }
      informar_pagamento: { Args: { codigo: string }; Returns: Json }
      lotacao_por_trecho: {
        Args: { p_viagem_id: string }
        Returns: {
          capacidade: number
          livres: number
          ocupados: number
          ordem_destino: number
          ordem_origem: number
          porto_destino: string
          porto_origem: string
        }[]
      }
      marcar_repasse_agencia: {
        Args: {
          p_bilhete_ids: string[]
          p_empresa_id: string
          p_observacao?: string
          p_pago: boolean
          p_usuario_id: string
        }
        Returns: Json
      }
      movimentar_caixa: {
        Args: { p_observacao?: string; p_tipo: string; p_valor: number }
        Returns: Json
      }
      pedido_publico: { Args: { codigo: string }; Returns: Json }
      precos_agencia_trecho: {
        Args: {
          p_convenio_id?: string
          p_destino_ordem: number
          p_origem_ordem: number
          p_viagem_id: string
        }
        Returns: {
          taxa_embarque: number
          tipo: Database["public"]["Enums"]["tipo_passageiro"]
          valor_piso: number
          valor_tabela: number
        }[]
      }
      rastrear_encomenda: { Args: { codigo: string }; Returns: Json }
      receber_pedido: {
        Args: { p_codigo: string; p_metodo: string }
        Returns: Json
      }
      registrar_impressao: { Args: { p_codigo: string }; Returns: Json }
      resultado_evento: { Args: never; Returns: Json }
      resumo_agencias_parceiras: {
        Args: { p_fim: string; p_inicio: string }
        Returns: {
          a_devolver: number
          a_receber: number
          a_receber_qtd: number
          agencia_id: string
          bilhetes_periodo: number
          margem_periodo: number
          repasse_periodo: number
          vendido_periodo: number
        }[]
      }
      resumo_financeiro: {
        Args: { fim: string; inicio: string }
        Returns: Json
      }
      salvar_mapa_assentos: {
        Args: { p_assentos: Json; p_colunas: number; p_embarcacao_id: string }
        Returns: Json
      }
      transferir_bilhete_agencia: {
        Args: {
          p_bilhete_id: string
          p_empresa_id: string
          p_motivo?: string
          p_passageiro: Json
          p_usuario_id: string
        }
        Returns: Json
      }
      trocar_poltrona: {
        Args: { p_assento_id: string; p_passagem_id: string }
        Returns: Json
      }
      validar_embarque: { Args: { qr_token: string }; Returns: Json }
      vender_passagem_agencia: {
        Args: { p_agencia_id: string; p_dados: Json }
        Returns: Json
      }
    }
    Enums: {
      canal_venda: "SITE" | "BALCAO" | "AGENCIA" | "WHATSAPP"
      funcao_tripulante:
        | "COMANDANTE"
        | "IMEDIATO"
        | "MAQUINISTA"
        | "MARINHEIRO"
        | "TAIFEIRO"
        | "COMISSARIO"
      metodo_pagamento:
        | "PIX"
        | "CARTAO_CREDITO"
        | "CARTAO_DEBITO"
        | "DINHEIRO"
        | "FATURADO"
      pagador_frete: "REMETENTE" | "DESTINATARIO"
      papel_usuario: "ADMIN" | "GERENTE" | "VENDEDOR" | "CONFERENTE"
      status_agencia_parceira: "PENDENTE" | "APROVADA" | "SUSPENSA" | "RECUSADA"
      status_bilhete_agencia: "EMITIDO" | "CANCELADO" | "TRANSFERIDO"
      status_embarcacao: "ATIVA" | "MANUTENCAO" | "INATIVA"
      status_encomenda:
        | "RECEBIDA"
        | "EMBARCADA"
        | "EM_TRANSITO"
        | "DISPONIVEL_RETIRADA"
        | "ENTREGUE"
        | "DEVOLVIDA"
      status_pagamento: "PENDENTE" | "APROVADO" | "RECUSADO" | "ESTORNADO"
      status_passagem:
        | "RESERVADA"
        | "EMITIDA"
        | "EMBARCADA"
        | "CANCELADA"
        | "NAO_COMPARECEU"
      status_pedido:
        | "AGUARDANDO_PAGAMENTO"
        | "PAGO"
        | "CANCELADO"
        | "EXPIRADO"
        | "REEMBOLSADO"
      status_viagem:
        | "PROGRAMADA"
        | "EMBARQUE"
        | "EM_CURSO"
        | "CONCLUIDA"
        | "CANCELADA"
      tipo_assento: "POLTRONA" | "POLTRONA_JANELA" | "ESPECIAL"
      tipo_passageiro:
        | "INTEIRA"
        | "CRIANCA"
        | "COLO"
        | "IDOSO"
        | "ESTUDANTE"
        | "PCD"
      tipo_viagem_extra: "EXTRA" | "FRETAMENTO"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      canal_venda: ["SITE", "BALCAO", "AGENCIA", "WHATSAPP"],
      funcao_tripulante: [
        "COMANDANTE",
        "IMEDIATO",
        "MAQUINISTA",
        "MARINHEIRO",
        "TAIFEIRO",
        "COMISSARIO",
      ],
      metodo_pagamento: [
        "PIX",
        "CARTAO_CREDITO",
        "CARTAO_DEBITO",
        "DINHEIRO",
        "FATURADO",
      ],
      pagador_frete: ["REMETENTE", "DESTINATARIO"],
      papel_usuario: ["ADMIN", "GERENTE", "VENDEDOR", "CONFERENTE"],
      status_agencia_parceira: ["PENDENTE", "APROVADA", "SUSPENSA", "RECUSADA"],
      status_bilhete_agencia: ["EMITIDO", "CANCELADO", "TRANSFERIDO"],
      status_embarcacao: ["ATIVA", "MANUTENCAO", "INATIVA"],
      status_encomenda: [
        "RECEBIDA",
        "EMBARCADA",
        "EM_TRANSITO",
        "DISPONIVEL_RETIRADA",
        "ENTREGUE",
        "DEVOLVIDA",
      ],
      status_pagamento: ["PENDENTE", "APROVADO", "RECUSADO", "ESTORNADO"],
      status_passagem: [
        "RESERVADA",
        "EMITIDA",
        "EMBARCADA",
        "CANCELADA",
        "NAO_COMPARECEU",
      ],
      status_pedido: [
        "AGUARDANDO_PAGAMENTO",
        "PAGO",
        "CANCELADO",
        "EXPIRADO",
        "REEMBOLSADO",
      ],
      status_viagem: [
        "PROGRAMADA",
        "EMBARQUE",
        "EM_CURSO",
        "CONCLUIDA",
        "CANCELADA",
      ],
      tipo_assento: ["POLTRONA", "POLTRONA_JANELA", "ESPECIAL"],
      tipo_passageiro: [
        "INTEIRA",
        "CRIANCA",
        "COLO",
        "IDOSO",
        "ESTUDANTE",
        "PCD",
      ],
      tipo_viagem_extra: ["EXTRA", "FRETAMENTO"],
    },
  },
} as const

