#!/bin/bash
# Run tests based on which directory the edited file is in

# Run worker tests if the edited file is in the worker directory
if [[ "$file_path" == *"worker/"* ]] && [[ "$file_path" != *".test.ts" ]]; then
	cd "$CLAUDE_PROJECT_DIR"
	bun run test:worker:run
fi

# Run app tests if the edited file is in the src directory
if [[ "$file_path" == *"src/"* ]] && [[ "$file_path" != *".test.ts"* ]]; then
	cd "$CLAUDE_PROJECT_DIR"
	bun run test:app:run
fi
