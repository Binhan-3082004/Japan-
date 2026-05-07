using System.Text.RegularExpressions;

namespace LearningService.Services;

public class SvgResult
{
    public bool Found { get; set; }
    public string? SvgContent { get; set; }
    public int StrokeCount { get; set; }
}

public class KanjiVGService
{
    private readonly HttpClient _http;
    private const string BASE = "https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji/";

    public KanjiVGService(HttpClient http)
    {
        _http = http;
    }

    public async Task<SvgResult> FetchSvgAsync(string character)
    {
        try
        {
            var cp = char.ConvertToUtf32(character, 0).ToString("x5");
            
            // Create a cancellation token for timeout
            using var cts = new CancellationTokenSource(TimeSpan.FromSeconds(5));
            var res = await _http.GetAsync($"{BASE}{cp}.svg", cts.Token);
            
            if (!res.IsSuccessStatusCode)
                return new SvgResult { Found = false };

            var svg = await res.Content.ReadAsStringAsync(cts.Token);
            return new SvgResult
            {
                Found = true,
                SvgContent = svg,
                StrokeCount = Regex.Matches(svg, "<path").Count
            };
        }
        catch (OperationCanceledException)
        {
            // Timeout occurred
            return new SvgResult { Found = false };
        }
        catch
        {
            return new SvgResult { Found = false };
        }
    }
}
