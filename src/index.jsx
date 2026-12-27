import { createRouter } from "@solidjs/router"
import { render } from "@solidjs/web"
import { NotFound } from "./pages/_404.jsx"
import { Home } from "./pages/Home/index.jsx"
import "./style.css"

const Router = createRouter({
  base: import.meta.env.PROD ? "/dxwire" : "/",
  routes: [
    { path: "/", component: Home },
    { path: "*", component: NotFound },
  ],
})

/**
 * Main application component.
 * Sets up the router for the SolidJS routing system.
 * @returns {import("solid-js").JSX.Element}
 */
function App() {
  return (
    <main>
      <Router />
    </main>
  )
}

render(() => <App />, document.getElementById("app"))
