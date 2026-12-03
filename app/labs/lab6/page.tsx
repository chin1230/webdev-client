import { AccountProvider } from "../../(kambaz)/account/AccountContext";
import Session from "../../(kambaz)/account/Session";
import Connection from "./Connection";
import Todos from "./Todos";
import Lab6Users from "./Users";

export default function Lab6() {
  return (
    <main id="wd-lab6" className="p-4">
      <h1 className="text-2xl font-bold">Lab 6</h1>

      <Connection />
      <Todos />

      <section id="wd-lab6-users" className="my-4">
        <AccountProvider>
          <Session>
            <Lab6Users />
          </Session>
        </AccountProvider>
      </section>
    </main>
  );
}