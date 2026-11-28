export default async (request, context) => {
  let { query } = context.params
  query = decodeURI(query)

  console.log(`Query: ${query}`)

  if (query?.length <= 3 || !query?.slice(-6)?.includes('(')) {
    console.log(`Searching for ${query}`)
    return Response.redirect(`https://letterboxd.com/search/${query}`)
  }

  const year = query?.slice(-6)?.replace('(', '')?.replace(')','') || ''
  const results = await search(query.replace(query.slice(-7), '').toLowerCase(), year)
  
  if (results.length > 0) {
    console.log(`Redirecting to ${results[0].title} (${results[0].release_date})`)
    return Response.redirect(`https://letterboxd.com/tmdb/${results[0].id}`)
  }
  return Response.redirect(`https://letterboxd.com/search/${query}`)

}

async function search(query, year) {
  const url = `https://api.themoviedb.org/3/search/movie?query=${encodeURI(query)}${year ? `&year=${year}` : ''}&include_adult=false`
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
  path: "/search/:query",
  cache: "manual",
}