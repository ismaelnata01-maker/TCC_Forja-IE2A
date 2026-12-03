
import Image from "next/image";
import { Heart } from "lucide-react";
import styles from "./cardJogo.module.css";

type CardJogoProps = {
    nome: string;
    imagem: string;
    link?: string | null;
    categoria?: string;
    preco?: string;
    precoAntigo?: string;
    desconto?: string;
    avaliacao?: string;
    favoritado?: boolean;
    onAlternarFavorito?: () => void;
};

export default function CardJogo({
    nome,
    imagem,
    link,
    categoria,
    preco,
    precoAntigo,
    desconto,
    avaliacao,
    favoritado = false,
    onAlternarFavorito,
}: CardJogoProps) {
    let linkValido = false;

    if (link) {
        try {
            const url = new URL(link);
            linkValido =
                url.protocol === "http:" || url.protocol === "https:";
        } catch {
            linkValido = false;
        }
    }

    return (
        <article className={styles.cardJogo}>
            <div className={styles.imagemJogo}>
                {linkValido ? (
                    <a
                        href={link!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.linkImagem}
                        aria-label={`Abrir ${nome} na loja`}
                    >
                        <Image
                            src={imagem}
                            alt={nome}
                            fill
                            unoptimized
                            sizes="(max-width: 750px) 50vw, 25vw"
                        />
                    </a>
                ) : (
                    <Image
                        src={imagem}
                        alt={nome}
                        fill
                        unoptimized
                        sizes="(max-width: 750px) 50vw, 25vw"
                    />
                )}

                {desconto && (
                    <span className={styles.seloDesconto}>
                        {desconto}
                    </span>
                )}

                {onAlternarFavorito && (
                    <button
                        type="button"
                        className={`${styles.botaoFavorito} ${
                            favoritado ? styles.favoritado : ""
                        }`}
                        onClick={onAlternarFavorito}
                        aria-label={
                            favoritado
                                ? `Remover ${nome} dos favoritos`
                                : `Adicionar ${nome} aos favoritos`
                        }
                    >
                        <Heart
                            size={19}
                            fill={favoritado ? "currentColor" : "none"}
                        />
                    </button>
                )}
            </div>

            <div className={styles.infoJogo}>
                {categoria && <span>{categoria}</span>}

                {linkValido ? (
                    <a
                        href={link!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.linkNome}
                    >
                        <h3>{nome}</h3>
                    </a>
                ) : (
                    <h3>{nome}</h3>
                )}

                {precoAntigo && preco ? (
                    <div className={styles.precosPromocao}>
                        <del>{precoAntigo}</del>
                        <strong>{preco}</strong>
                    </div>
                ) : (
                    preco && <strong>{preco}</strong>
                )}

                {avaliacao && (
                    <div className={styles.avaliacao}>
                        <span>★</span>
                        <span>{avaliacao}</span>
                    </div>
                )}
            </div>
        </article>
    );
}
