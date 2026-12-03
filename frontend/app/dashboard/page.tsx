
"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import styles from "./page.module.css";
import Sidebar from "@/componentes/sidebar";
import CardJogo from "@/componentes/CardJogo";

import {
    Search,
    Bell,
    User,
    ArrowRight,
} from "lucide-react";

type Jogo = {
    id: number;
    titulo: string;
    genero: string;
    plataforma: string;
    imagemUrl: string | null;
    preco: number;
    linkCompra: string | null;
};

function formatarPreco(preco: number) {
    return new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL",
    }).format(preco);
}

export default function Dashboard() {
    const [pesquisa, setPesquisa] = useState("");
    const [mostrarSugestoes, setMostrarSugestoes] = useState(false);
    const [jogos, setJogos] = useState<Jogo[]>([]);
    const [erroCatalogo, setErroCatalogo] = useState("");
    const [carregando, setCarregando] = useState(true);

    const router = useRouter();

    useEffect(() => {
        let ativo = true;

        async function carregarJogos() {
            try {
                const response = await fetch("/api/jogos");

                if (!response.ok) {
                    throw new Error(
                        "Não foi possível carregar os jogos do catálogo."
                    );
                }

                const dados: Jogo[] = await response.json();

                if (ativo) {
                    setJogos(dados);
                }
            } catch (e) {
                if (ativo) {
                    setErroCatalogo(
                        e instanceof Error
                            ? e.message
                            : "Não foi possível conectar ao servidor."
                    );
                }
            } finally {
                if (ativo) {
                    setCarregando(false);
                }
            }
        }

        void carregarJogos();

        return () => {
            ativo = false;
        };
    }, []);

    const sugestoes = jogos
        .filter((jogo) =>
            jogo.titulo.toLowerCase().includes(pesquisa.toLowerCase().trim())
        )
        .slice(0, 5);

    function pesquisarJogo(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!pesquisa.trim()) return;

        setMostrarSugestoes(false);

        router.push(`/catalogo?busca=${encodeURIComponent(pesquisa)}`);
    }

    function selecionarJogo(titulo: string) {
        setPesquisa(titulo);
        setMostrarSugestoes(false);

        router.push(`/catalogo?busca=${encodeURIComponent(titulo)}`);
    }

    return (
        <main className={styles.main}>
            <Sidebar />

            <div className={styles.conteudo}>
                <header className={styles.header}>
                    <form
                        className={styles.pesquisa}
                        onSubmit={pesquisarJogo}
                    >
                        <Search size={20} />

                        <input
                            type="text"
                            placeholder="Pesquisar jogos..."
                            value={pesquisa}
                            onFocus={() => setMostrarSugestoes(true)}
                            onChange={(event) => {
                                setPesquisa(event.target.value);
                                setMostrarSugestoes(true);
                            }}
                        />

                        {mostrarSugestoes && pesquisa.trim() && (
                            <div className={styles.listaSugestoes}>
                                {sugestoes.length > 0 ? (
                                    sugestoes.map((jogo) => (
                                        <button
                                            type="button"
                                            key={jogo.id}
                                            className={styles.sugestao}
                                            onMouseDown={(event) =>
                                                event.preventDefault()
                                            }
                                            onClick={() =>
                                                selecionarJogo(jogo.titulo)
                                            }
                                        >
                                            <div className={styles.imagemSugestao}>
                                                <Image
                                                    src={
                                                        jogo.imagemUrl ||
                                                        "/jogos/cyberpunk.jpg"
                                                    }
                                                    alt={jogo.titulo}
                                                    fill
                                                    unoptimized
                                                    sizes="40px"
                                                />
                                            </div>

                                            <div className={styles.infoSugestao}>
                                                <strong>{jogo.titulo}</strong>
                                                <span>
                                                    {jogo.genero} · {jogo.plataforma}
                                                </span>
                                            </div>

                                            <Search size={16} />
                                        </button>
                                    ))
                                ) : (
                                    <p className={styles.semSugestoes}>
                                        Nenhum jogo encontrado.
                                    </p>
                                )}
                            </div>
                        )}
                    </form>

                    <div className={styles.acoesHeader}>
                        <button
                            className={styles.botaoIcone}
                            aria-label="Notificações"
                        >
                            <Bell size={21} />
                        </button>

                        <Link
                            href="/perfil"
                            className={styles.perfil}
                            aria-label="Meu perfil"
                        >
                            <User size={21} />
                        </Link>
                    </div>
                </header>

                <section className={styles.banner}>
                    <div className={styles.bannerConteudo}>
                        <span className={styles.bannerTag}>
                            DESTAQUE DA SEMANA
                        </span>

                        <h1>
                            Sua próxima
                            <br />
                            grande aventura
                            <br />
                            começa aqui.
                        </h1>

                        <p>
                            Descubra novos mundos, encontre seus jogos
                            favoritos e aproveite ofertas especiais.
                        </p>

                        <Link
                            href="/catalogo"
                            className={styles.botaoBanner}
                        >
                            Explorar jogos
                            <ArrowRight size={18} />
                        </Link>
                    </div>

                    <div className={styles.bannerImagem}>
                        <Image
                            src={
                                jogos[0]?.imagemUrl ||
                                "/jogos/cyberpunk.jpg"
                            }
                            alt={jogos[0]?.titulo || "Destaque do catálogo"}
                            fill
                            unoptimized
                            priority
                            sizes="(max-width: 750px) 100vw, 50vw"
                        />
                    </div>
                </section>

                <section className={styles.secao}>
                    <div className={styles.tituloSecao}>
                        <div>
                            <span className={styles.subtitulo}>
                                ESCOLHAS PARA VOCÊ
                            </span>

                            <h2>Jogos para descobrir</h2>
                        </div>

                        <Link
                            href="/catalogo"
                            className={styles.verTodos}
                        >
                            Ver todos
                            <ArrowRight size={17} />
                        </Link>
                    </div>

                    <div className={styles.listaJogos}>
                        {carregando && (
                            <p>Carregando jogos...</p>
                        )}

                        {erroCatalogo && (
                            <p role="alert">{erroCatalogo}</p>
                        )}

                        {!carregando &&
                            !erroCatalogo &&
                            jogos.length === 0 && (
                                <p>
                                    Nenhum jogo cadastrado no catálogo.
                                </p>
                            )}

                        {!carregando &&
                            !erroCatalogo &&
                            jogos.slice(0, 12).map((jogo) => (
                                <CardJogo
                                    key={jogo.id}
                                    nome={jogo.titulo}
                                    imagem={
                                        jogo.imagemUrl ||
                                        "/jogos/cyberpunk.jpg"
                                    }
                                    categoria={`${jogo.genero} / ${jogo.plataforma}`}
                                    preco={formatarPreco(jogo.preco)}
                                    link={jogo.linkCompra}
                                />
                            ))}
                    </div>
                </section>

                <footer className={styles.footer}>
                    © 2026 IE2A Store — Todos os direitos reservados.
                </footer>
            </div>
        </main>
    );
}
