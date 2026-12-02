
"use client";

import { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Sidebar from "@/componentes/sidebar";
import { Heart, Search } from "lucide-react";
import styles from "./page.module.css";

type Jogo = {
    id: number;
    titulo: string;
    descricao: string;
    genero: string;
    plataforma: string;
    imagemUrl: string | null;
    anoLancamento: number | null;
    preco: number;
    linkCompra: string | null;
};

type Desejo = {
    jogoId: number;
};

type JogoForm = {
    titulo: string;
    descricao: string;
    genero: string;
    plataforma: string;
    imagemUrl: string;
    anoLancamento: string;
    preco: string;
    linkCompra: string;
};

const formularioVazio: JogoForm = {
    titulo: "",
    descricao: "",
    genero: "",
    plataforma: "",
    imagemUrl: "",
    anoLancamento: "",
    preco: "0",
    linkCompra: "",
};

function formatarPreco(preco: number) {
    return new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL",
    }).format(preco);
}

async function lerErro(response: Response, mensagemPadrao: string) {
    const texto = await response.text();

    try {
        const mensagem: unknown = JSON.parse(texto);
        return typeof mensagem === "string" ? mensagem : mensagemPadrao;
    } catch {
        return texto || mensagemPadrao;
    }
}

function CatalogoConteudo() {
    const searchParams = useSearchParams();
    const [jogos, setJogos] = useState<Jogo[]>([]);
    const [busca, setBusca] = useState(() => searchParams.get("busca") ?? "");
    const [favoritos, setFavoritos] = useState<Set<number>>(new Set());
    const [busca, setBusca] = useState(termoBusca);
    const [carregando, setCarregando] = useState(true);
    const [carregandoDesejos, setCarregandoDesejos] = useState(true);
    const [salvando, setSalvando] = useState(false);
    const [salvandoJogo, setSalvandoJogo] = useState(false);
    const [ehAdmin, setEhAdmin] = useState(false);
    const [formAberto, setFormAberto] = useState(false);
    const [jogoEditando, setJogoEditando] = useState<number | null>(null);
    const [formulario, setFormulario] = useState<JogoForm>(formularioVazio);
    const [erro, setErro] = useState("");
    const [mensagem, setMensagem] = useState("");

    useEffect(() => {
        let ativo = true;

        async function carregarJogos() {
            setCarregando(true);
            setErro("");

            try {
                const parametros = new URLSearchParams();

                if (busca.trim()) {
                    parametros.set("busca", busca.trim());
                }

                const response = await fetch(`/api/jogos?${parametros.toString()}`);

                if (!response.ok) {
                    throw new Error(await lerErro(response, "Não foi possível carregar o catálogo."));
                }

                const dados: Jogo[] = await response.json();

                if (ativo) {
                    setJogos(dados);
                }
            } catch (e) {
                if (ativo) {
                    setErro(e instanceof Error ? e.message : "Não foi possível conectar ao servidor.");
                }
            } finally {
                if (ativo) {
                    setCarregando(false);
                }
            }
        }

        const intervalo = setTimeout(() => {
            void carregarJogos();
        }, 300);

        return () => {
            ativo = false;
            clearTimeout(intervalo);
        };
    }, [busca]);

    useEffect(() => {
        let ativo = true;

        async function carregarDesejos() {
            try {
                const response = await fetch("/api/desejos");

                if (!response.ok) {
                    if (response.status === 401) {
                        throw new Error("Entre na sua conta para usar a lista de desejos.");
                    }

                    throw new Error(await lerErro(response, "Não foi possível carregar seus favoritos."));
                }

                const desejos: Desejo[] = await response.json();

                if (ativo) {
                    setFavoritos(new Set(desejos.map((desejo) => desejo.jogoId)));
                }
            } catch (e) {
                if (ativo) {
                    setMensagem(e instanceof Error ? e.message : "Não foi possível carregar seus favoritos.");
                }
            } finally {
                if (ativo) 
                    setCarregandoDesejos(false);
            }
        }

        async function verificarAdministrador() {
            try {
                const response = await fetch("/api/me");
                if (!response.ok) {
                    if (response.status !== 401) {
                        throw new Error(await lerErro(response, "Não foi possível verificar as permissões."));
                    }
                    return;
                }

                const usuario: { cargo?: string } = await response.json();
                if (ativo) setEhAdmin(usuario.cargo === "ADMIN");
            } catch (e) {
                if (ativo) {
                    setMensagem(e instanceof Error ? e.message : "Não foi possível verificar as permissões.");
                }
            }
        }

        void carregarJogos();
        void carregarDesejos();
        void verificarAdministrador();
        return () => {
            ativo = false;
        };
    }, []);

    async function alternarFavorito(jogoId: number) {
        const removendo = favoritos.has(jogoId);

        setSalvando(true);
        setErro("");
        setMensagem("");

        try {
            const response = await fetch(`/api/desejos/${jogoId}`, {
                method: removendo ? "DELETE" : "POST",
            });

            if (!response.ok) {
                if (response.status === 401) {
                    throw new Error("Faça login para adicionar jogos à sua lista de desejos.");
                }

                throw new Error(await lerErro(response, "Não foi possível atualizar sua lista de desejos."));
            }

            setFavoritos((atuais) => {
                const atualizados = new Set(atuais);

                if (removendo) {
                    atualizados.delete(jogoId);
                } else {
                    atualizados.add(jogoId);
                }

                return atualizados;
            });

            setMensagem(removendo ? "Jogo removido da lista de desejos." : "Jogo adicionado à lista de desejos.");
        } catch (e) {
            setErro(e instanceof Error ? e.message : "Não foi possível conectar ao servidor.");
        } finally {
            setSalvando(false);
        }
    }

    function abrirNovoJogo() {
        setFormulario(formularioVazio);
        setJogoEditando(null);
        setFormAberto(true);
        setErro("");
        setMensagem("");
    }

    function abrirEdicao(jogo: Jogo) {
        setFormulario({
            titulo: jogo.titulo,
            descricao: jogo.descricao,
            genero: jogo.genero,
            plataforma: jogo.plataforma,
            imagemUrl: jogo.imagemUrl ?? "",
            anoLancamento: jogo.anoLancamento?.toString() ?? "",
            preco: jogo.preco.toString(),
            linkCompra: jogo.linkCompra ?? "",
        });
        setJogoEditando(jogo.id);
        setFormAberto(true);
        setErro("");
        setMensagem("");
    }

    function fecharFormulario() {
        setFormAberto(false);
        setJogoEditando(null);
    }

    async function salvarJogo(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setSalvandoJogo(true);
        setErro("");
        setMensagem("");

        const dados = {
            titulo: formulario.titulo.trim(),
            descricao: formulario.descricao.trim(),
            genero: formulario.genero.trim(),
            plataforma: formulario.plataforma.trim(),
            imagemUrl: formulario.imagemUrl.trim() || null,
            anoLancamento: formulario.anoLancamento ? Number(formulario.anoLancamento) : null,
            preco: Number(formulario.preco),
            linkCompra: formulario.linkCompra.trim() || null,
        };

        try {
            const response = await fetch(
                jogoEditando === null ? "/api/jogos" : `/api/jogos/${jogoEditando}`,
                {
                    method: jogoEditando === null ? "POST" : "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(dados),
                },
            );
            if (!response.ok) {
                if (response.status === 401 || response.status === 403) {
                    throw new Error("Sua conta não tem permissão para gerenciar jogos.");
                }
                throw new Error(await lerErro(response, "Não foi possível salvar o jogo."));
            }

            const jogoSalvo: Jogo = await response.json();
            setJogos((atuais) => {
                const atualizados = jogoEditando === null
                    ? [...atuais, jogoSalvo]
                    : atuais.map((jogo) => jogo.id === jogoSalvo.id ? jogoSalvo : jogo);
                return atualizados.sort((a, b) => a.titulo.localeCompare(b.titulo, "pt-BR"));
            });
            setMensagem(jogoEditando === null ? "Jogo cadastrado com sucesso." : "Jogo atualizado com sucesso.");
            fecharFormulario();
        } catch (e) {
            setErro(e instanceof Error ? e.message : "Não foi possível conectar ao servidor.");
        } finally {
            setSalvandoJogo(false);
        }
    }

    async function removerJogo(jogo: Jogo) {
        if (!window.confirm(`Deseja remover "${jogo.titulo}"?`)) return;

        setSalvandoJogo(true);
        setErro("");
        setMensagem("");
        try {
            const response = await fetch(`/api/jogos/${jogo.id}`, { method: "DELETE" });
            if (!response.ok) {
                if (response.status === 401 || response.status === 403) {
                    throw new Error("Sua conta não tem permissão para remover jogos.");
                }
                throw new Error(await lerErro(response, "Não foi possível remover o jogo."));
            }

            setJogos((atuais) => atuais.filter((item) => item.id !== jogo.id));
            setFavoritos((atuais) => {
                const atualizados = new Set(atuais);
                atualizados.delete(jogo.id);
                return atualizados;
            });
            setMensagem("Jogo removido com sucesso.");
        } catch (e) {
            setErro(e instanceof Error ? e.message : "Não foi possível conectar ao servidor.");
        } finally {
            setSalvandoJogo(false);
        }
    }

    const jogosFiltrados = jogos.filter((jogo) =>
        `${jogo.titulo} ${jogo.genero} ${jogo.plataforma}`
            .toLowerCase()
            .includes(busca.toLowerCase().trim())
    );

    return (
        <main className={styles.main}>
            <Sidebar />

            <div className={styles.conteudo}>
                <header className={styles.headerCatalogo}>
                    <h1>Catálogo de Jogos</h1>
                    <p>{jogosFiltrados.length} jogos encontrados no catálogo.</p>
                    <input
                        className={styles.buscaCatalogo}
                        type="search"
                        aria-label="Pesquisar jogos no catálogo"
                        placeholder="Pesquisar por título, gênero ou plataforma"
                        value={busca}
                        onChange={(event) => setBusca(event.target.value)}
                    />
                    {ehAdmin && (
                        <button type="button" className={styles.botaoAdmin} onClick={abrirNovoJogo}>
                            Adicionar jogo
                        </button>
                    )}
                </header>

                {ehAdmin && formAberto && (
                    <form className={styles.formularioJogo} onSubmit={salvarJogo}>
                        <h2>{jogoEditando === null ? "Cadastrar jogo" : "Editar jogo"}</h2>
                        <div className={styles.camposFormulario}>
                            <label>
                                Título
                                <input
                                    required
                                    value={formulario.titulo}
                                    onChange={(event) => setFormulario({ ...formulario, titulo: event.target.value })}
                                />
                            </label>
                            <label>
                                Gênero
                                <input
                                    required
                                    value={formulario.genero}
                                    onChange={(event) => setFormulario({ ...formulario, genero: event.target.value })}
                                />
                            </label>
                            <label>
                                Plataforma
                                <input
                                    required
                                    value={formulario.plataforma}
                                    onChange={(event) => setFormulario({ ...formulario, plataforma: event.target.value })}
                                />
                            </label>
                            <label>
                                Ano de lançamento
                                <input
                                    type="number"
                                    min="1950"
                                    max="2100"
                                    value={formulario.anoLancamento}
                                    onChange={(event) => setFormulario({ ...formulario, anoLancamento: event.target.value })}
                                />
                            </label>
                            <label>
                                Preço (R$)
                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    required
                                    value={formulario.preco}
                                    onChange={(event) => setFormulario({ ...formulario, preco: event.target.value })}
                                />
                            </label>
                            <label>
                                URL da imagem
                                <input
                                    type="text"
                                    value={formulario.imagemUrl}
                                    onChange={(event) => setFormulario({ ...formulario, imagemUrl: event.target.value })}
                                />
                            </label>
                            <label>
                                Link para compra
                                <input
                                    type="url"
                                    value={formulario.linkCompra}
                                    onChange={(event) => setFormulario({ ...formulario, linkCompra: event.target.value })}
                                    placeholder="https://..."
                                />
                            </label>
                            <label className={styles.campoDescricao}>
                                Descrição
                                <textarea
                                    required
                                    value={formulario.descricao}
                                    onChange={(event) => setFormulario({ ...formulario, descricao: event.target.value })}
                                />
                            </label>
                        </div>
                        <div className={styles.acoesFormulario}>
                            <button type="submit" className={styles.botaoAdmin} disabled={salvandoJogo}>
                                {salvandoJogo ? "Salvando..." : "Salvar"}
                            </button>
                            <button type="button" className={styles.botaoSecundario} onClick={fecharFormulario} disabled={salvandoJogo}>
                                Cancelar
                            </button>
                        </div>
                    </form>
                )}

                {erro && <p role="alert">{erro}</p>}

                {mensagem && (
                    <p role="status">
                        {mensagem}{" "}
                        {mensagem.includes("login") || mensagem.includes("conta") ? (
                            <Link href="/">Fazer login</Link>
                        ) : null}
                    </p>
                )}

                {carregando && <p>Carregando catálogo...</p>}

                {!carregando && !erro && jogosFiltrados.length === 0 && (
                    <p>{busca ? "Nenhum jogo corresponde à pesquisa." : "Nenhum jogo cadastrado no catálogo."}</p>
                )}

                <div className={styles.listaJogos}>
                    {jogosFiltrados.map((jogo) => {
                        const favoritado = favoritos.has(jogo.id);
                        const imagem = jogo.imagemUrl || "/jogos/cyberpunk.jpg";

                        return (
                            <article className={styles.cardJogo} key={jogo.id}>
                                <div className={styles.imagemJogo}>
                                    {jogo.linkCompra ? (
                                        <a
                                            href={jogo.linkCompra}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className={styles.linkImagem}
                                            aria-label={`Abrir ${jogo.titulo} na loja`}
                                        >
                                            <Image
                                                src={imagem}
                                                alt={jogo.titulo}
                                                fill
                                                unoptimized
                                                sizes="(max-width: 700px) 80vw, 250px"
                                            />
                                        </a>
                                    ) : (
                                        <Image
                                            src={imagem}
                                            alt={jogo.titulo}
                                            fill
                                            unoptimized
                                            sizes="(max-width: 700px) 80vw, 250px"
                                        />
                                    )}

                                    <button
                                        type="button"
                                        className={`${styles.botaoFavorito} ${
                                            favoritado ? styles.favoritado : ""
                                        }`}
                                        onClick={() => void alternarFavorito(jogo.id)}
                                        disabled={salvando || carregandoDesejos}
                                        aria-label={
                                            favoritado
                                                ? `Remover ${jogo.titulo} dos favoritos`
                                                : `Adicionar ${jogo.titulo} aos favoritos`
                                        }
                                        aria-pressed={favoritado}
                                    >
                                        <Heart
                                            size={19}
                                            fill={favoritado ? "currentColor" : "none"}
                                        />
                                    </button>
                                </div>

                                <div className={styles.infoJogo}>
                                    <p>{jogo.genero} · {jogo.plataforma}</p>
                                    <h3>
                                        {jogo.linkCompra ? (
                                            <a href={jogo.linkCompra} target="_blank" rel="noopener noreferrer">
                                                {jogo.titulo}
                                            </a>
                                        ) : jogo.titulo}
                                    </h3>
                                    <div className={styles.preco}>
                                        <span>{formatarPreco(jogo.preco)}</span>
                                    </div>
                                    {ehAdmin && (
                                        <div className={styles.acoesJogo}>
                                            <button type="button" onClick={() => abrirEdicao(jogo)} disabled={salvandoJogo}>
                                                Editar
                                            </button>
                                            <button type="button" onClick={() => void removerJogo(jogo)} disabled={salvandoJogo}>
                                                Remover
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </article>
                        );
                    })}
                </div>
            </div>
        </main>
    );
}

export default function CatalogoPage() {
    return (
        <Suspense fallback={<p>Carregando catálogo...</p>}>
            <CatalogoConteudo />
        </Suspense>
    );
}