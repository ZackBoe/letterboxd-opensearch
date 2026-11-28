export default async (request, context) => {
  const { query } = context.params

  if (query?.length <= 3) {
    console.log('Query too short')
    return new Response(JSON.stringify([query, []]), {
      headers: {
        'content-type': 'application/json',
        'cache-control': 'public, s-maxage=604800'
      }
    });
  }
  
  const results = await search(query.toLowerCase())
  
  let suggestions = []
  results.forEach(film => {
    suggestions.push(`${film.title} ${film.release_date?.length > 4 ? `(${film.release_date.split('-')[0]})` : '' }`)
  })

  console.log(suggestions)
  
  return new Response(JSON.stringify([decodeURI(query), suggestions]), {
    headers: {
      'content-type': 'application/json',
      'cache-control': 'public, s-maxage=259200'
    }
  });
}

async function search(query) {
  const url = `https://api.themoviedb.org/3/search/movie?query=${encodeURI(query)}&include_adult=false`
  console.log(`Searching: ${url}`)
  const search = await fetch(url, {
    headers: { 
      accept: 'application/json',
      Authorization: `Bearer ${Netlify.env.get('TMDB_API')}`
    }
  })
  .then(res => res.json())
  .catch(err => {
    console.error('error', err)
    return []
  })

  if (search?.results?.length > 0) return search.results
  else return []
}

export const config = {
  path: "/suggest/:query",
  cache: "manual",
}