export function Footer() {
    return (
        <footer className="border-t bg-muted/40 py-6 md:py-0">
            <div className="container flex flex-col items-center justify-between gap-4 md:h-24 md:flex-row max-w-screen-2xl px-4">
                <p className="text-balance text-center text-sm leading-loose text-muted-foreground md:text-left">
                    © {new Date().getFullYear()} Margaridas Beauty. Todos os direitos reservados.
                </p>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <a href="https://www.instagram.com/_margaridasbeauty/" target="_blank" rel="noopener noreferrer" className="hover:underline">Instagram</a>
                    <a href="https://www.facebook.com/profile.php?id=61583322231164" target="_blank" rel="noopener noreferrer" className="hover:underline">Facebook</a>
                </div>
            </div>
            <div className="border-t py-3 px-4">
                <p className="text-center text-xs tracking-wide text-muted-foreground opacity-80 transition-opacity hover:opacity-100">
                    Site feito por{" "}
                    <a href="https://rota-digital-bay.vercel.app/?utm_source=margaridas&utm_medium=rodape&utm_campaign=credito" target="_blank" rel="noopener noreferrer" className="font-semibold text-foreground underline decoration-1 underline-offset-4 hover:decoration-2">Rota Digital</a>
                    <span aria-hidden="true" className="mx-1.5 opacity-60">·</span>2026
                </p>
            </div>
        </footer>
    );
}
