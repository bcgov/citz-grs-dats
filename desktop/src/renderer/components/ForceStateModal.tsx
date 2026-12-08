import { Button } from "@bcgov/design-system-react-components";
import { Box, Modal, Stack, Typography } from "@mui/material";

type Props = {
  open: boolean;
  onClose: () => void;
  onForceWhatsNew: () => void;
  onForceVpn: () => void;
  onForceUpdateFound: () => void;
  onForceUpdateDownloaded: () => void;
};

const modalStyle = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: 420,
  bgcolor: "background.paper",
  border: "1px solid var(--modal-border)",
  borderRadius: "4px",
  boxShadow:
    "0px 25.6px 57.6px 0px #00000038, 0px 4.8px 14.4px 0px #0000002E",
};

export const ForceStateModal = ({
  open,
  onClose,
  onForceWhatsNew,
  onForceVpn,
  onForceUpdateFound,
  onForceUpdateDownloaded,
}: Props) => {
  const run = (action: () => void) => () => {
    onClose();
    action();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      style={{ zIndex: "9999" }}
      disableAutoFocus
    >
      <Stack gap={2} sx={modalStyle}>
        <Box
          sx={{
            padding: "16px 24px",
            borderBottom: "1px solid var(--modal-border)",
          }}
        >
          <Typography variant="h6">Force State</Typography>
          <Typography variant="body2">
            Temporarily forces a state. Resets on refresh or restart.
          </Typography>
        </Box>
        <Stack gap={1} sx={{ padding: "0 24px" }}>
          <Button variant="secondary" onPress={run(onForceWhatsNew)}>
            What's New
          </Button>
          <Button variant="secondary" onPress={run(onForceVpn)}>
            BC Gov Network Required
          </Button>
          <Button variant="secondary" onPress={run(onForceUpdateFound)}>
            Update Found
          </Button>
          <Button variant="secondary" onPress={run(onForceUpdateDownloaded)}>
            Update Downloaded
          </Button>
        </Stack>
        <Box
          sx={{
            display: "flex",
            justifyContent: "right",
            borderTop: "1px solid var(--modal-border)",
            padding: 2,
          }}
        >
          <Button variant="primary" onPress={onClose}>
            Close
          </Button>
        </Box>
      </Stack>
    </Modal>
  );
};
