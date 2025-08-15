"use client"
import { Checkbox, Icon, Menu } from "semantic-ui-react"
import { useApp } from "@/components/providers/data/app-provider"
import { LOG_TO_SERVER } from "@/lib/utils";
import { toast } from "sonner";
import Conditional from "./util/Conditional";
import Balance from "./Balance";
import { ethereum } from "@/lib/client";
import { useAuth } from "./providers/data";

export default function Header({}) {
	const app = useApp();

	return <Menu className="top" borderless attached="top" >
		<HeaderBranding />

		<Menu.Menu position="right" >
			<Conditional if={app.DEV.debug}>
				<Menu.Item>
					<button className="debug" onClick={() => {
						LOG_TO_SERVER(app);
						toast.warning("Sent app state to server for debugging");
					}}>
						Log to Server
					</button>
				</Menu.Item>
			</Conditional>
			<Conditional if={app.DEV.indev}>
				<Menu.Item>
					<span>In Development Mode</span>
				</Menu.Item>
			</Conditional>
			<HeaderUserSection />
		</Menu.Menu>
	</Menu>
}

function HeaderUserSection() {
	const app = useApp();
	const auth = useAuth();

	return (
		<Menu.Item>
			{app.user ? (
				<Conditional if={ethereum?.isMiniPay || app.DEV.forceMinipay}>
					<div className="p-2 raised card money"><Icon name="check" /> Connected to MiniPay</div>
				</Conditional>
			) : (
				auth.isLoading && <div className="p-2 card">Loading...</div>
			)}
			{/* <input type="checkbox" checked={app.DEV.forceMinipay} onChange={() => {
				app.DEV.forceMinipay = !app.DEV.forceMinipay;
			}} /> */}
		</Menu.Item>
	);
}


function HeaderBranding() {
	return <Menu.Item header>Decentralearn</Menu.Item>;
}