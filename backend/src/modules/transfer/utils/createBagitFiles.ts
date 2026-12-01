import type { TransferZod } from "@/modules/transfer/entities";
import type { FileMetadataZodType } from "@/modules/filelist/schemas";

type Props = {
  files: NonNullable<TransferZod["metadata"]>["files"];
  folders: string[]; // The folder names to include
};

export const createBagitFiles = ({
  files,
  folders,
}: Props): { bagit: Buffer; sha256Manifest: Buffer; md5Manifest: Buffer } => {
  // Create the content for bagit.txt
  const bagitContent =
    "BagIt-Version: 1.0\nTag-File-Character-Encoding: UTF-8\n";

  const relativeFolderPaths = folders.map((folder) => {
    const folderNameParts = folder.replaceAll("\\", "/").split("/");
    const folderName = folderNameParts[folderNameParts.length - 1];
    return { fullPath: folder.replaceAll("\\", "/"), folderName };
  });

  // Create the content for both manifest files
  let sha256ManifestContent = "";
  let md5ManifestContent = "";
  Object.entries(files).forEach(([folder, fileArray]) => {
    if (folders.includes(folder)) {
      fileArray.forEach((file: FileMetadataZodType) => {
        const relativeFolder = relativeFolderPaths.find(
          (entry) => entry.fullPath === folder.replaceAll("\\", "/")
        );
        let filePath = file.filepath.replaceAll("\\", "/");
        filePath = filePath.replace(
          relativeFolder?.fullPath!,
          relativeFolder?.folderName!
        );
        const sha256 = file.checksum["sha256"];
        const md5 = file.checksum["md5"];
        if (sha256) sha256ManifestContent += `${sha256} data/${filePath}\n`;
        if (md5) md5ManifestContent += `${md5} data/${filePath}\n`;
      });
    }
  });

  // Return all three buffers
  return {
    bagit: Buffer.from(bagitContent, "utf-8"),
    sha256Manifest: Buffer.from(sha256ManifestContent, "utf-8"),
    md5Manifest: Buffer.from(md5ManifestContent, "utf-8"),
  };
};
