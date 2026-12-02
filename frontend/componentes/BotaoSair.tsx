"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import styles from "./botaoSair.module.css";

type BotaoSairProps = {
    variant?: "sidebar" | "header";
};

export default function BotaoSair({ variant = "header" }: BotaoSairProps) {
    const [carregando, setCarregando] = useState(false);
    const [erro, setErro] = useState("");
    const router = useRouter();

    async function sair() {
        setCarregando(true);
        setErro("");

        try {
            const response = await fetch("/api/logout", { method: "POST" });
            if (!response.ok) {
                const texto = await response.text();
                let mensagem = texto;
                try {
                    const resposta: unknown = JSON.parse(texto);
                    if (typeof resposta === "string") mensagem = resposta;
                } catch {
                    // The response body may be plain text.
                }
                throw new Error(mensagem || "Não foi possível encerrar a sessão.");
            }

            router.replace("/");
            router.refresh();
        } catch (e) {
            setErro(e instanceof Error ? e.message : "Não foi possível conectar ao servidor.");
        } finally {
            setCarregando(false);
        }
    }

    return (
        <div className={styles.container}>
            <button
                type="button"
                className={`${styles.botao} ${styles[variant]}`}
                onClick={() => void sair()}
                disabled={carregando}
                aria-label="Sair da conta"
            >
                <LogOut size={18} />
                <span>{carregando ? "Saindo..." : "Sair"}</span>
            </button>
            {erro && <p className={styles.erro} role="alert">{erro}</p>}
        </div>
    );
}
