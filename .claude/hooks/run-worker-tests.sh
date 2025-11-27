#!/bin/bash
# Run worker tests if the edited file is in the worker directory

if [[ "$file_path" == *"worker/"* ]] && [[ "$file_path" != *".test.ts" ]]; then
	cd "$CLAUDE_PROJECT_DIR"
	bun run test:run
fi
