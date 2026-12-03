"use client";

import { useEffect, useState } from "react";
import { X, UserRound, Mail, Lock } from "lucide-react";
import styles from "./ModalEditarPerfil.module.css";

type ModalEditarPerfilProps = {
    aberto: boolean;
    fechar: () => void;
    nomeAtual: string;
    emailAtual: string;
    salvar: (dados: {
        nome: string;
        email: string;
        senha?: string;
    }) => void;
};

export default function ModalEditarPerfil({
    aberto,
    fechar,
    nomeAtual,
    emailAtual,
    salvar
}: ModalEditarPerfilProps) {
    const [nome, setNome] = useState(nomeAtual);
    const [email, setEmail] = useState(emailAtual);
    const [senha, setSenha] = useState("");
    const [confirmarSenha, setConfirmarSenha] = useState("");
    const [erro, setErro] = useState("");

    if (!aberto) return null;

    function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (senha && senha !== confirmarSenha) {
            setErro("As senhas não coincidem.");
            return;
        }

        if (senha && senha.length < 6) {
            setErro("A senha deve ter pelo menos 6 caracteres.");
            return;
        }

        salvar({
            nome,
            email,
            ...(senha ? { senha } : {})
        });

        fechar();
    }

    return (
        <div className={styles.overlay} onClick={fechar}>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                <div className={styles.header}>
                    <div>
                        <span className={styles.subtitulo}>CONFIGURAÇÕES DA CONTA</span>
                        <h2>Editar perfil</h2>
                        <p>Atualize suas informações pessoais.</p>
                    </div>

                    <button
                        type="button"
                        className={styles.fechar}
                        onClick={fechar}
                    >
                        <X size={21} />
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className={styles.campos}>
                        <div className={styles.campo}>
                            <label htmlFor="nome">Nome completo</label>
                            <div className={styles.inputContainer}>
                                <UserRound size={19} />
                                <input
                                    id="nome"
                                    type="text"
                                    value={nome}
                                    onChange={(e) => setNome(e.target.value)}
                                    placeholder="Seu nome"
                                    required
                                />
                            </div>
                        </div>

                        <div className={styles.campo}>
                            <label htmlFor="email">E-mail</label>
                            <div className={styles.inputContainer}>
                                <Mail size={19} />
                                <input
                                    id="email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="seuemail@email.com"
                                    required
                                />
                            </div>
                        </div>

                        <div className={styles.campo}>
                            <label htmlFor="senha">Nova senha</label>
                            <div className={styles.inputContainer}>
                                <Lock size={19} />
                                <input
                                    id="senha"
                                    type="password"
                                    value={senha}
                                    onChange={(e) => setSenha(e.target.value)}
                                    placeholder="Digite sua nova senha"
                                />
                            </div>
                        </div>

                        <div className={styles.campo}>
                            <label htmlFor="confirmarSenha">Confirmar nova senha</label>
                            <div className={styles.inputContainer}>
                                <Lock size={19} />
                                <input
                                    id="confirmarSenha"
                                    type="password"
                                    value={confirmarSenha}
                                    onChange={(e) => setConfirmarSenha(e.target.value)}
                                    placeholder="Confirme sua nova senha"
                                />
                            </div>
                        </div>
                    </div>

                    {erro && (
                        <p className={styles.erro} role="alert">
                            {erro}
                        </p>
                    )}

                    <div className={styles.acoes}>
                        <button
                            type="button"
                            className={styles.cancelar}
                            onClick={fechar}
                        >
                            Cancelar
                        </button>

                        <button
                            type="submit"
                            className={styles.salvar}
                        >
                            Salvar alterações
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}