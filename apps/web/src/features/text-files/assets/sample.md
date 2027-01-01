# Soup recipes

A paragraph with **bold**, *italic*, ~~crossed out~~, `code` and a [link to the docs](https://example.com/docs "The docs").
This line belongs to the same paragraph.  
This one comes after a line break. See <https://example.com/all> too.

## Ingredients

- Carrots
- Onions
  - red
  - white
    1. big
    2. small
- Water

1. Cut everything

2. Cook it for 20 minutes

9. Serve it
10. Eat it

> A quote with *style*.
>
> > And one in it.

### Times

| Soup | Minutes | Good |
| :--- | ------: | :--: |
| Carrot | 20 | yes |
| Onion | 35 | **very** |

#### Code

```js
const cook = async (minutes) => {
  await wait(minutes * 60_000); // Don't forget it.

  return 'soup';
};
```

    four spaces in front

##### Formulas

Inside of text $E = mc^2$ and $$\frac{a}{b}$$, but not $5 or $10.

$$
\int_0^\infty e^{-x^2} dx = \frac{\sqrt{\pi}}{2}
$$

A mistake: $\notathing{x}$

###### The rest

---

![A bowl of soup](https://example.com/soup.png) and [https://example.com](https://evil.example) and [bad](javascript:alert(1)).

<b>HTML stays text</b> &amp; done
