# The COLD CASE paper, built with paper-kit (github.com/saulofilho/paper-kit, beside this repo by default).
#   make -C docs/paper     figures -> index.html -> cold-case-paper.pdf, then the checks:
#                          every decimal has a source, no page leaves a blank column foot.
KIT ?= ../../../paper-kit
ROOT = ../..
SOURCES = $(ROOT)/firmware/src/lean.c $(ROOT)/firmware/src/eng_noir.c $(ROOT)/CHANGELOG.md

paper:
	cd $(ROOT) && python3 tools/paper_figures.py
	node $(KIT)/tools/build.mjs paper.src.html
	node $(KIT)/tools/paper-pdf.mjs index.html cold-case-paper.pdf
	node $(KIT)/tools/check-numbers.mjs index.html $(addprefix --source ,$(SOURCES))
	swift $(KIT)/tools/pdf-pages.swift cold-case-paper.pdf --gaps

.PHONY: paper
