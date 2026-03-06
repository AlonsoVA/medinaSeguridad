import "../styles/globals.css";
import Nav from "../components/Nav";

export const metadata = {
  title: "Hash Security App",
  description:
    "App educativa para demostrar algoritmos hash, integridad, firmas simuladas y gestión de contraseñas."
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>
        <div className="appShell">
          <Nav />
          <main className="container">{children}</main>
          <footer className="footer">
            <span>
              Hecho con Next.js (App Router) + JavaScript — Demo educativa (no usar
              en producción).
            </span>
          </footer>
        </div>
      </body>
    </html>
  );
}

