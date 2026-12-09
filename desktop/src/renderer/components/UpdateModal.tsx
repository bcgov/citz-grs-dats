import { Button } from "@bcgov/design-system-react-components";
import { Box, Modal, Stack, Typography } from "@mui/material";
import SystemUpdateAltIcon from "@mui/icons-material/SystemUpdateAlt";

export type UpdateModalState = "available" | "downloaded";

type Props = {
  state: UpdateModalState | null;
  onInstall: () => void;
};

const modalStyle = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: 600,
  bgcolor: "background.paper",
  border: "1px solid var(--modal-border)",
  borderRadius: "4px",
  boxShadow: "0px 25.6px 57.6px 0px #00000038, 0px 4.8px 14.4px 0px #0000002E",
};

const headerStyle = {
  display: "flex",
  flexDirection: "row",
  gap: 1,
  padding: "16px 24px",
  borderBottom: "1px solid var(--modal-border)",
};

const contentStyle = {
  display: "flex",
  flexDirection: "column",
  gap: 3,
  height: "fit-content",
  padding: "8px 24px",
  marginBottom: "16px",
};

// Not dismissable: no onClose, so backdrop clicks and Escape do nothing.
export const UpdateModal = ({ state, onInstall }: Props) => {
  const downloaded = state === "downloaded";

  return (
    <Modal open={state !== null} disableAutoFocus>
      <Stack gap={3} sx={modalStyle}>
        <Box sx={headerStyle}>
          <SystemUpdateAltIcon sx={{ color: "#F8BB47", width: "20px" }} />
          <Typography variant="h3" sx={{ color: "var(--text)" }}>
            {downloaded ? "Update Ready" : "Update Required"}
          </Typography>
        </Box>

        <Box sx={contentStyle}>
          {downloaded ? (
            <>
              <Typography>
                An update has been downloaded. You must restart and install it
                before you can continue working in DATS.
              </Typography>
              <Box sx={{ display: "flex", justifyContent: "right" }}>
                <Button variant="primary" onPress={onInstall}>
                  Restart and Install
                </Button>
              </Box>
            </>
          ) : (
            <>
              <Typography>
                A new version of DATS is available and is being downloaded. You
                must install it before you can continue working in DATS.
              </Typography>
              <Typography sx={{ fontStyle: "italic", color: "#474543" }}>
                This message will update automatically once the download is
                complete.
              </Typography>
            </>
          )}
        </Box>
      </Stack>
    </Modal>
  );
};
