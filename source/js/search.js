// Treat query text as literal words. Render titles and excerpts without HTML interpolation.
function searchFunc(path, searchId, contentId) {
    var input = document.getElementById(searchId);
    var output = document.getElementById(contentId);
    if (!input || !output) return;
    output.setAttribute('aria-live','polite');
    $.ajax({
        url: path, dataType: 'xml',
        error: function(){ output.textContent='暂时无法读取搜索索引，请稍后重试。'; },
        success: function(xml) {
            var rows=Array.from(xml.querySelectorAll('entry')).map(function(entry){
                function field(name){var v=entry.querySelector(name);return v ? v.textContent.trim() : '';}
                return {title:field('title'),url:field('url'),body:field('content').replace(/<[^>]*>/g,' ')};
            });
            function render(){
                output.textContent='';
                var value=input.value.trim().toLowerCase();
                if(!value) return;
                var words=value.split(/\s+/);
                var list=document.createElement('div');
                list.className='search-result-list';
                rows.forEach(function(row){
                    var content=(row.title+' '+row.body).toLowerCase();
                    if(!row.url || !words.every(function(w){return content.indexOf(w)!==-1;}))return;
                    var url;
                    try {url=new URL(row.url,location.href);} catch(e){return;}
                    if(url.protocol!=='https:' && url.protocol!=='http:')return;
                    var result=document.createElement('div');
                    result.className='search-result-list-item';
                    var link=document.createElement('a');
                    link.className='search-result-title';link.href=url.href;link.textContent=row.title;
                    result.appendChild(link);list.appendChild(result);
                });
                if(list.childElementCount) output.appendChild(list);
                else output.textContent='没有匹配的文章。';
            }
            input.addEventListener('input',render);render();
        }
    });
}
searchFunc('/search.xml','local-search-input','local-search-result');
