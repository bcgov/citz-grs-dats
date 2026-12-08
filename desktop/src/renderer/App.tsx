import { useEffect, useState } from "react";
import {
	AuthProvider,
	NavigateProvider,
	useAppCloseHandler,
	useReleaseNotes,
} from "@/renderer/hooks";
import { HashRouter } from "react-router";
import {
	CloseApplicationModal,
	ConfigureProcessingModal,
	ForceStateModal,
	UpdateModal,
	type UpdateModalState,
} from "./components";
import { AppLayout } from "./layouts";
import { Routes } from "./routes";
import { VPNMonitor } from "./utilities";

const AppClosePrompt = () => {
	const { showClosePrompt, confirmClose, cancelClose } = useAppCloseHandler();

	return (
		<CloseApplicationModal
			open={showClosePrompt}
			onClose={cancelClose}
			onConfirm={confirmClose}
		/>
	);
};

function App(): JSX.Element {
	const { ReleaseNotesModal, openModal: openReleaseNotes } = useReleaseNotes();

	const [showConfigureProcessing, setShowConfigureProcessing] = useState(false);
	const [showForceState, setShowForceState] = useState(false);
	const [forceVpn, setForceVpn] = useState(false);
	const [forcedUpdate, setForcedUpdate] = useState<UpdateModalState | null>(
		null,
	);
	const [realUpdate, setRealUpdate] = useState<UpdateModalState | null>(null);

	useEffect(() => {
		const apply = (s: "none" | "available" | "downloaded") =>
			setRealUpdate(s === "none" ? null : s);
		window.api.getUpdateState().then(apply);
		window.api.onUpdateState(apply);
	}, []);

	useEffect(() => {
		const handler = () => setShowConfigureProcessing(true);
		window.api.onOpenConfigureProcessing(handler);
		window.api.onOpenForceState(() => setShowForceState(true));
		return () => {
			window.removeEventListener("open-configure-processing", handler);
		};
	}, []);

	return (
		<>
			<VPNMonitor forceShow={forceVpn}>
				<AuthProvider>
					<HashRouter>
						<NavigateProvider>
							<AppLayout>
								<Routes />
							</AppLayout>
							<ReleaseNotesModal />
							<AppClosePrompt />
						</NavigateProvider>
					</HashRouter>
				</AuthProvider>
			</VPNMonitor>
			<ConfigureProcessingModal
				open={showConfigureProcessing}
				onClose={() => setShowConfigureProcessing(false)}
			/>
			<ForceStateModal
				open={showForceState}
				onClose={() => setShowForceState(false)}
				onForceWhatsNew={openReleaseNotes}
				onForceVpn={() => setForceVpn(true)}
				onForceUpdateFound={() => setForcedUpdate("available")}
				onForceUpdateDownloaded={() => setForcedUpdate("downloaded")}
			/>
			<UpdateModal
				state={forcedUpdate ?? realUpdate}
				onInstall={() =>
					forcedUpdate ? setForcedUpdate(null) : window.api.installUpdate()
				}
			/>
		</>
	);
}

export default App;
