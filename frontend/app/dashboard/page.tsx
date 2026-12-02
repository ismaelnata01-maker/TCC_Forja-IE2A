
"use client";

import { useEffect, useState } from "react";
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
    Flame,
    Tag,
} from "lucide-react";

type Jogo = {
    id: number;
    titulo: string;
    genero: string;
    plataforma: string;
    imagemUrl: string | null;
    preco: number;
};

function formatarPreco(preco: number) {
    return new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL",
    }).format(preco);
}

const promocoes = [
    {
        id: 1,
        nome: "Battlefield 2042",
        imagem: "/jogos/battlefield.jpg",
        precoAntigo: "R$ 249,90",
        preco: "R$ 74,90",
        desconto: "-70%",
        link: "https://store.steampowered.com/app/1517290/Battlefield_2042/",
    },
    {
        id: 2,
        nome: "Cyberpunk 2077",
        imagem: "/jogos/cyberpunk.jpg",
        precoAntigo: "R$ 199,90",
        preco: "R$ 99,90",
        desconto: "-50%",
        link: "https://store.steampowered.com/app/1091500/Cyberpunk_2077/",
    },
    {
        id: 3,
        nome: "Red Dead Redemption 2",
        imagem: "/jogos/reddead.jpg",
        precoAntigo: "R$ 299,90",
        preco: "R$ 149,90",
        desconto: "-50%",
        link: "https://store.steampowered.com/app/1174180/Red_Dead_Redemption_2/",
    },
];

const populares = [
    {
        id: 1,
        nome: "Grand Theft Auto V",
        imagem: "/jogos/gta.jpg",
        categoria: "Mundo aberto",
        link: "https://store.steampowered.com/app/271590/Grand_Theft_Auto_V/",
    },
    {
        id: 2,
        nome: "Fortnite",
        imagem: "/jogos/fortnite.jpg",
        categoria: "Battle Royale",
        link: "https://store.epicgames.com/p/fortnite",
    },
    {
        id: 3,
        nome: "God of War Ragnarök",
        imagem: "/jogos/godofwar.jpg",
        categoria: "Ação / Aventura",
        link: "https://store.steampowered.com/app/2322010/God_of_War_Ragnarok/",
    },
];

export default function Dashboard() {
    const [pesquisa, setPesquisa] = useState("");
    const [mostrarSugestoes, setMostrarSugestoes] = useState(false);
    const [jogos, setJogos] = useState<Jogo[]>([]);
    const [erroCatalogo, setErroCatalogo] = useState("");

    const router = useRouter();

    useEffect(() => {
        let ativo = true;

        async function carregarJogos() {
            try {
                const response = await fetch("/api/jogos");
                if (!response.ok) {
                    throw new Error("Não foi possível carregar os jogos do catálogo.");
                }
                const dados: Jogo[] = await response.json();
                if (ativo) setJogos(dados);
            } catch (e) {
                if (ativo) {
                    setErroCatalogo(e instanceof Error ? e.message : "Não foi possível conectar ao servidor.");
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

    function pesquisarJogo(event: React.FormEvent<HTMLFormElement>) {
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
                                                    src={jogo.imagemUrl || "/jogos/cyberpunk.jpg"}
                                                    alt={jogo.titulo}
                                                    fill
                                                    unoptimized
                                                    sizes="40px"
                                                />
                                            </div>

                                            <div className={styles.infoSugestao}>
                                                <strong>{jogo.titulo}</strong>
                                                <span>{jogo.genero} · {jogo.plataforma}</span>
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

                        <Link href="/catalogo" className={styles.botaoBanner}>
                            Explorar jogos
                            <ArrowRight size={18} />
                        </Link>
                    </div>

                    <div className={styles.bannerImagem}>
                        <Image
                            src={jogos[0]?.imagemUrl || "/jogos/cyberpunk.jpg"}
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
                            <h2>Jogos em destaque</h2>
                        </div>

                        <Link href="/catalogo" className={styles.verTodos}>
                            Ver todos
                            <ArrowRight size={17} />
                        </Link>
                    </div>

                    <div className={styles.listaJogos}>
                        {jogos.slice(0, 4).map((jogo) => (
                            <CardJogo
                                key={jogo.id}
                                nome={jogo.titulo}
                                imagem={jogo.imagemUrl || "/jogos/cyberpunk.jpg"}
                                categoria={`${jogo.genero} / ${jogo.plataforma}`}
                                preco={formatarPreco(jogo.preco)}
                                link="/catalogo"
                            />
                        ))}
                        {erroCatalogo && <p role="alert">{erroCatalogo}</p>}
                        {!erroCatalogo && jogos.length === 0 && (
                            <p>Nenhum jogo cadastrado no catálogo.</p>
                        )}
                    </div>
                </section>

                <section className={styles.secao}>
                    <div className={styles.tituloSecao}>
                        <div>
                            <span className={styles.subtitulo}>
                                <Tag size={14} />
                                OFERTAS ESPECIAIS
                            </span>
                            <h2>Promoções imperdíveis</h2>
                        </div>

                        <Link href="/promocoes" className={styles.verTodos}>
                            Ver promoções
                            <ArrowRight size={17} />
                        </Link>
                    </div>

                    <div className={styles.listaJogos}>
                        {promocoes.map((jogo) => (
                            <CardJogo
                                key={jogo.id}
                                nome={jogo.nome}
                                imagem={jogo.imagem}
                                precoAntigo={jogo.precoAntigo}
                                preco={jogo.preco}
                                desconto={jogo.desconto}
                                link={jogo.link}
                            />
                        ))}
                    </div>
                </section>

                <section className={styles.secao}>
                    <div className={styles.tituloSecao}>
                        <div>
                            <span className={styles.subtitulo}>
                                <Flame size={14} />
                                EM ALTA
                            </span>
                            <h2>Mais populares</h2>
                        </div>

                        <Link href="/catalogo" className={styles.verTodos}>
                            Explorar catálogo
                            <ArrowRight size={17} />
                        </Link>
                    </div>

                    <div className={styles.listaJogos}>
                        {populares.map((jogo) => (
                            <CardJogo
                                key={jogo.id}
                                nome={jogo.nome}
                                imagem={jogo.imagem}
                                categoria={jogo.categoria}
                                avaliacao="Em alta na loja"
                                link={jogo.link}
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
