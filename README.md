# Azeon

Azeon is where I write about hard things while I'm still learning them.

The first project is **P vs NP**, a question that has been open since 1971 and has a million-dollar prize on it. I looked for one place that explained it properly from zero and couldn't find it, so I wrote one. It starts with what an algorithm is, and you don't need any background to follow it.

Read it here: https://mazizbahoo.github.io/azeon

## What it covers

80 posts in 7 phases.

1. [Foundations](https://mazizbahoo.github.io/azeon/p-vs-np/foundations): algorithms, Turing machines, Big-O, what P and NP mean
2. [NP-Completeness](https://mazizbahoo.github.io/azeon/p-vs-np/np-completeness): reductions, SAT, the Traveling Salesman, Sudoku, Minesweeper
3. [Complexity Zoo](https://mazizbahoo.github.io/azeon/p-vs-np/complexity-zoo): coNP, PSPACE, EXP, randomness, quantum computing
4. [Failed Proofs](https://mazizbahoo.github.io/azeon/p-vs-np/failed-proofs): why nobody has solved it yet
5. [Real-World Impact](https://mazizbahoo.github.io/azeon/p-vs-np/real-world-impact): encryption, delivery routes, protein folding
6. [Heuristics](https://mazizbahoo.github.io/azeon/p-vs-np/heuristics): what people do when a problem is too hard to solve exactly
7. [Final Verdict](https://mazizbahoo.github.io/azeon/p-vs-np/final-verdict): what each answer would mean, what the experts think, and a full index

Most posts have a figure you can click around in.

## Run it locally

You need Node 20 or newer.

```bash
git clone https://github.com/mazizbahoo/azeon.git
cd azeon
npm install
npm start
```

The posts are in `p-vs-np/`, the blog is in `blog/`, and the interactive figures are in `src/components/`. The site is built with [Docusaurus](https://docusaurus.io).

## Found a mistake?

[Open an issue](https://github.com/mazizbahoo/azeon/issues). I'm learning this as I go, so there will be some. This is a solo project, so I'm not taking pull requests right now.

## About me

I'm Aziz, a CS student at Forman Christian College in Lahore, Pakistan. When I'm not doing this I'm probably solving a Rubik's cube.

## License

[MIT](LICENSE)
