# Demo

Run `./demo/run.sh` from the repository root with [Pi](https://pi.dev) on your PATH and dependencies installed. Press `Enter` to run `/openai-fast`. The built-in footer shows `fast` below the model line. Run the command again to turn it off. Press `Ctrl+D` in the empty editor to exit.

This preview uses a temporary Pi profile and placeholder OAuth data. It handles ordinary prompts locally, so you can test the command and footer without a subscription or a model request.

## Screenshot

Run `./demo/screenshot.sh` with ImageMagick 7 to rebuild `screenshot.png` from `demo/original.png`. The script highlights the footer status and removes empty rows between the notification and the editor. The outline and dimming are not part of Pi. If you replace the original, remove private data and metadata first and adjust `region` and `-chop` to fit the new capture.
