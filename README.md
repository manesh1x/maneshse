# maneshse

My personal site. Live at [maneshse.netlify.app](https://maneshse.netlify.app).

12,000 dots follow your cursor and spell my name. As you scroll, they turn into a shape for each job and project: a capitol for a Texas Senate bill, a car for my detailing business, a stack of coins for a money-lessons site.

One section is a small model of my AAMAS 2027 paper. A lottery picks 100 people from a pool that has fake identities in it, and you sweep your cursor over the panel to find them.

## How it works

- `public/index.html` has the page and its styles.
- `public/field.js` has the dots. Each shape is a function that returns 12,000 points. A spring pulls every dot toward its point, the cursor pushes it away, and WebGL draws the result.
- There are no frameworks and no build step.
- With reduced motion turned on, the dots stay still.

Written with Claude.

## Run it

```
cd public
python3 -m http.server
```

Then open `http://localhost:8000`.

The typeface is [Archivo](https://github.com/Omnibus-Type/Archivo), under the SIL Open Font License.
