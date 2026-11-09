.PHONY: test deploy open

test:
	node test.js

open:
	open index.html

deploy: test
	./deploy.sh
