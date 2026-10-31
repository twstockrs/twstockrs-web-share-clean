import {cpSync} from 'node:fs';
import path from 'node:path';

export function copyReleaseWeb(source, destination) {
    // Keep sample documentation in source/dev builds. Existing host managers
    // accept the sample JSON files but deliberately reject Markdown in releases.
    const root = path.resolve(source);
    cpSync(root, destination, {
        recursive: true,
        filter: file => path.relative(root, file).split(path.sep).join('/') !== 'samples/README.md',
    });
}
