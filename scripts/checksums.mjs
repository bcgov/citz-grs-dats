import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { opendir, stat } from 'node:fs/promises';
import { join, relative, resolve } from 'node:path';
import { performance } from 'node:perf_hooks';

// Usage: node scripts/checksums.mjs "C:\path\to\folder"
// Results are CSV on stdout; timing and errors are on stderr.
// Symbolic links are skipped to avoid cycles and leaving the chosen folder.
const folder = process.argv[2];
if (!folder || process.argv.length !== 3) {
	console.error('Usage: node scripts/checksums.mjs <folder-path>');
	process.exit(1);
}

const root = resolve(folder);
const started = performance.now();
let processed = 0;
let errors = 0;

function reportError(path, error) {
	errors++;
	console.error(`Error processing ${JSON.stringify(path)}: ${error.message}`);
	process.exitCode = 1;
}

async function walk(directory) {
	try {
		for await (const entry of await opendir(directory)) {
			const path = join(directory, entry.name);
			if (entry.isDirectory()) {
				await walk(path);
			} else if (entry.isFile()) {
				try {
					const sha256 = createHash('sha256');
					const md5 = createHash('md5');
					for await (const chunk of createReadStream(path)) {
						sha256.update(chunk);
						md5.update(chunk);
					}
					const name = relative(root, path).replaceAll('"', '""');
					console.log(`"${name}",${sha256.digest('hex')},${md5.digest('hex')}`);
					processed++;
				} catch (error) {
					reportError(path, error);
				}
			}
		}
	} catch (error) {
		reportError(directory, error);
	}
}

try {
	if (!(await stat(root)).isDirectory()) {
		throw new Error('The supplied path must be a folder.');
	}
	console.log('File,SHA-256,MD5');
	await walk(root);
} catch (error) {
	reportError(root, error);
} finally {
	const elapsed = Math.floor((performance.now() - started) / 1000);
	console.error(
		`Processed ${processed} files; ${errors} errors. Elapsed: ${Math.floor(elapsed / 60)} minutes ${elapsed % 60} seconds.`,
	);
}
