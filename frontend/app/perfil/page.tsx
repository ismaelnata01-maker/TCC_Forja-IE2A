"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { UserRound, Heart, ArrowRight, LayoutDashboard } from "lucide-react";
import ModalEditarPerfil from "@/componentes/ModalEditarPerfil";
import styles from "./page.module.css";
import BotaoSair from "@/componentes/BotaoSair";

type Usuario = {
    id: number;
    nome: string;
    email: string;
};

export default function Perfil() {
    const [usuario, setUsuario] = useState<Usuario | null>(null);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");
    const [modalAberta, setModalAberta] = useState(false);

    useEffect(() => {
        let ativo = true;

        async function carregarDados() {
            try {
                const perfilResponse = await fetch("/api/me");

                if (!perfilResponse.ok) {
                    const mensagem = await perfilResponse.text();
                    throw new Error(
                        mensagem.replace(/^"|"$/g, "") ||
                        "Não foi possível carregar o perfil."
                    );
                }

                const perfil: Usuario = await perfilResponse.json();

                if (ativo) {
                    setUsuario(perfil);
                }
            } catch (e) {
                if (ativo) {
                    setErro(
                        e instanceof Error
                            ? e.message
                            : "Não foi possível conectar ao servidor."
                    );
                }
            } finally {
                if (ativo) setCarregando(false);
            }
        }

        void carregarDados();

        return () => {
            ativo = false;
        };
    }, []);

    const iniciais = usuario?.nome
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((parte) => parte[0])
        .join("")
        .toUpperCase() ?? "?";

    return (
        <main className={styles.main}>
            <header className={styles.header}>
                <Link href="/dashboard" className={styles.logo}>
                    IE<span>2A</span>
                </Link>

                <nav>
                    <Link href="/dashboard">Início</Link>
                    <Link href="/promocoes">Promoções</Link>
                    <Link href="/favoritos">Favoritos</Link>
                    <Link href="/dashboard">
                        <LayoutDashboard size={16} />
                        Início
                    </Link>

                    <Link href="/favoritos">
                        <Heart size={16} />
                        Favoritos
                    </Link>
                </nav>

                <span className={styles.usuarioHeader}>{usuario?.nome ?? "Minha conta"}</span>
                <BotaoSair />
            </header>

            <section className={styles.conteudo}>
                <div className={styles.tituloPagina}>
                    <div>
                        <span className={styles.subtitulo}>ÁREA DO CLIENTE</span>
                        <h1>Meu perfil<span>.</span></h1>
                        <p>Gerencie suas informações pessoais na IE2A Store.</p>
                    </div>

                    <div className={styles.tituloIcone}>
                        <UserRound size={27} />
                    </div>
                </div>

                {erro && <p className={styles.erro} role="alert">{erro}</p>}

                {carregando && (
                    <p className={styles.carregando}>Carregando dados do perfil...</p>
                )}

                <section className={styles.perfilCard}>
                    <div className={styles.perfilTopo}>
                        <span>INFORMAÇÕES DA CONTA</span>
                        <span className={styles.statusConta}>
                            <span></span>
                            Conta ativa
                        </span>
                    </div>

                    <div className={styles.perfilCorpo}>
                        <div className={styles.avatarContainer}>
                            <div className={styles.avatar}>{iniciais}</div>
                        </div>

                        <div className={styles.dadosUsuario}>
                            <span className={styles.identificacao}>CLIENTE IE2A</span>
                            <h2>{usuario?.nome ?? "Perfil indisponível"}</h2>
                            <p>{usuario?.email ?? ""}</p>
                        </div>

                        <button
                            className={styles.botaoEditar}
                            onClick={() => setModalAberta(true)}
                            disabled={!usuario}
                        >
                            <UserRound size={16} />
                            Editar perfil
                        </button>
                    </div>
                </section>

                <div className={styles.secaoTitulo}>
                    <div>
                        <span>SUA EXPERIÊNCIA</span>
                        <h2>Acesso rápido</h2>
                    </div>
                </div>

                <section className={styles.atalhos}>
                    <Link href="/favoritos" className={styles.atalhoCard}>
                        <div className={styles.atalhoIcone}>
                            <Heart size={23} />
                        </div>

                        <div className={styles.atalhoInfo}>
                            <h3>Meus favoritos</h3>
                            <p>Encontre novamente os jogos que você salvou.</p>
                        </div>

                        <div className={styles.atalhoSeta}>
                            <ArrowRight size={19} />
                        </div>
                    </Link>
                </section>

                <section className={styles.mensagem}>
                    <div className={styles.mensagemIcone}>
                        <Heart size={21} />
                    </div>

                    <div>
                        <h3>Bem-vindo à IE2A Store!</h3>
                        <p>
                            Sua experiência gamer começa aqui. Explore nossa loja
                            e encontre seus próximos jogos favoritos.
                        </p>
                    </div>
                </section>
            </section>

            <footer className={styles.footer}>
                <Link href="/dashboard" className={styles.footerLogo}>
                    IE<span>2A</span>
                </Link>

                <p>© 2026 IE2A Store — Todos os direitos reservados.</p>
            </footer>

            {modalAberta && (
    <ModalEditarPerfil
        aberto={modalAberta}
        fechar={() => setModalAberta(false)}
        nomeAtual={usuario?.nome ?? ""}
        emailAtual={usuario?.email ?? ""}
        salvar={(dados: {
            nome: string;
            email: string;
            senha?: string;
        }) => {
            setUsuario((atual) =>
                atual
                    ? { ...atual, nome: dados.nome, email: dados.email }
                    : atual
            );
        }}
    />
)}
        </main>
    );
}